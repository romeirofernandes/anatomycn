export const REPO = "https://github.com/romeirofernandes/anatomycn";

/** A new issue with the request already written into it. */
export const requestUrl = (request: string) =>
  `${REPO}/issues/new?${new URLSearchParams({ title: `figure request: ${request}` })}`;
