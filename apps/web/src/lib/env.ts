/**
 * Typed view of the web env.
 *
 * Constraints live in `.env.schema`. Varlock enforces them when Next.js loads
 * environment files (the `@next/env` override plus `varlockNextConfigPlugin`).
 * Call sites keep using this object; it does not run a second schema.
 */
function required(value: string | undefined, name: string): string {
  if (value === undefined || value.length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  NEXT_PUBLIC_API_URL: required(process.env.NEXT_PUBLIC_API_URL, "NEXT_PUBLIC_API_URL"),
  DATABASE_URL: required(process.env.DATABASE_URL, "DATABASE_URL"),
  BETTER_AUTH_SECRET: required(process.env.BETTER_AUTH_SECRET, "BETTER_AUTH_SECRET"),
  BETTER_AUTH_URL: required(process.env.BETTER_AUTH_URL, "BETTER_AUTH_URL"),
  GITHUB_CLIENT_ID: required(process.env.GITHUB_CLIENT_ID, "GITHUB_CLIENT_ID"),
  GITHUB_CLIENT_SECRET: required(process.env.GITHUB_CLIENT_SECRET, "GITHUB_CLIENT_SECRET"),
  R2_ACCOUNT_ID: required(process.env.R2_ACCOUNT_ID, "R2_ACCOUNT_ID"),
  R2_ACCESS_KEY_ID: required(process.env.R2_ACCESS_KEY_ID, "R2_ACCESS_KEY_ID"),
  R2_SECRET_ACCESS_KEY: required(process.env.R2_SECRET_ACCESS_KEY, "R2_SECRET_ACCESS_KEY"),
  R2_BUCKET: required(process.env.R2_BUCKET, "R2_BUCKET"),
  NEXT_PUBLIC_R2_PUBLIC_URL: required(
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL,
    "NEXT_PUBLIC_R2_PUBLIC_URL",
  ),
  AZURE_SERVICE_BUS_CONNECTION_STRING: required(
    process.env.AZURE_SERVICE_BUS_CONNECTION_STRING,
    "AZURE_SERVICE_BUS_CONNECTION_STRING",
  ),
  AZURE_SERVICE_BUS_QUEUE_NAME: required(
    process.env.AZURE_SERVICE_BUS_QUEUE_NAME,
    "AZURE_SERVICE_BUS_QUEUE_NAME",
  ),
  WORKER_SECRET: required(process.env.WORKER_SECRET, "WORKER_SECRET"),
  CRON_SECRET: required(process.env.CRON_SECRET, "CRON_SECRET"),
};
