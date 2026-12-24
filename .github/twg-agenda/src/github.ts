import type { Octokit } from "@octokit/rest";

export const VOTE_LABEL = "TWG:Vote";

export interface Repository {
  owner: string;
  repo: string;
}

export interface ChangedFile {
  path: string;
  status: string;
  additions: number;
  deletions: number;
  /** GitHub leaves this out for binary files and very large diffs. */
  patch?: string | undefined;
}

export interface VotePullRequest {
  number: number;
  title: string;
  url: string;
  author: string;
  openedAt: Date;
  isDraft: boolean;
  description: string;
  files: ChangedFile[];
}

/** Every open pull request that carries the vote label, oldest first. */
export async function collectVotePullRequests(
  octokit: Octokit,
  repository: Repository
): Promise<VotePullRequest[]> {
  // The issues endpoint is the only REST listing that filters by label. It also returns issues.
  const labelled = await octokit.paginate(octokit.rest.issues.listForRepo, {
    ...repository,
    labels: VOTE_LABEL,
    state: "open",
    sort: "created",
    direction: "asc",
    per_page: 100,
  });

  const pullRequests: VotePullRequest[] = [];
  for (const item of labelled) {
    if (!item.pull_request) continue;
    const files = await octokit.paginate(octokit.rest.pulls.listFiles, {
      ...repository,
      pull_number: item.number,
      per_page: 100,
    });
    pullRequests.push({
      number: item.number,
      title: item.title,
      url: item.html_url,
      author: item.user?.login ?? "ghost",
      openedAt: new Date(item.created_at),
      isDraft: item.draft ?? false,
      description: item.body ?? "",
      files: files.map((file) => ({
        path: file.filename,
        status: file.status,
        additions: file.additions,
        deletions: file.deletions,
        patch: file.patch,
      })),
    });
  }
  return pullRequests;
}

export interface DiscussionTarget {
  repositoryId: string;
  categoryId: string;
  /** Set when this meeting's agenda has already been posted. */
  existingUrl: string | undefined;
}

interface DiscussionTargetResponse {
  repository: {
    id: string;
    hasDiscussionsEnabled: boolean;
    discussionCategories: { nodes: { id: string; name: string }[] };
    discussions: { nodes: { url: string; body: string }[] };
  };
}

/** Finds where to post, and whether a discussion containing `marker` is already there. */
export async function findDiscussionTarget(
  octokit: Octokit,
  { owner, repo }: Repository,
  categoryName: string,
  marker: string
): Promise<DiscussionTarget> {
  const { repository } = await octokit.graphql<DiscussionTargetResponse>(
    `query DiscussionTarget($owner: String!, $repo: String!) {
      repository(owner: $owner, name: $repo) {
        id
        hasDiscussionsEnabled
        discussionCategories(first: 100) { nodes { id name } }
        discussions(first: 100, orderBy: { field: CREATED_AT, direction: DESC }) {
          nodes { url body }
        }
      }
    }`,
    { owner, repo }
  );

  if (!repository.hasDiscussionsEnabled) {
    throw new Error(
      `Discussions are turned off for ${owner}/${repo}. Turn them on under Settings > General > Features.`
    );
  }

  const categories = repository.discussionCategories.nodes;
  const category = categories.find(
    ({ name }) => name.toLowerCase() === categoryName.toLowerCase()
  );
  if (!category) {
    const names = categories.map(({ name }) => name).join(", ");
    throw new Error(
      `${owner}/${repo} has no "${categoryName}" discussion category. Set the TWG_DISCUSSION_CATEGORY repository variable to one of: ${names}.`
    );
  }

  return {
    repositoryId: repository.id,
    categoryId: category.id,
    existingUrl: repository.discussions.nodes.find(({ body }) =>
      body.includes(marker)
    )?.url,
  };
}

/** Opens the discussion and returns its URL. */
export async function openDiscussion(
  octokit: Octokit,
  { repositoryId, categoryId }: DiscussionTarget,
  title: string,
  body: string
): Promise<string> {
  const response = await octokit.graphql<{
    createDiscussion: { discussion: { url: string } };
  }>(
    `mutation OpenDiscussion($input: CreateDiscussionInput!) {
      createDiscussion(input: $input) { discussion { url } }
    }`,
    { input: { repositoryId, categoryId, title, body } }
  );
  return response.createDiscussion.discussion.url;
}
