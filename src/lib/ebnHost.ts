// The Akron/Canton Bobcat Hub gets its own web address so members never see
// Coach Lyman branding. Anything served on these hosts opens the hub directly.
export const EBN_HUB_HOSTS = [
  "akroncantonbobcats.com",
  "www.akroncantonbobcats.com",
  "hub.akroncantonbobcats.com",
];

export const isEBNHubHost = (hostname: string = window.location.hostname) =>
  EBN_HUB_HOSTS.includes(hostname.toLowerCase());
