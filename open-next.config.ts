import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// No ISR or on-demand revalidation is used, so no incremental cache is needed.
export default defineCloudflareConfig()
