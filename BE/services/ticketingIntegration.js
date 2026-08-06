/**
 * Mock integration service for Jira and ServiceNow
 */

const syncToJira = async (ticket) => {
  // In a real scenario, this would use Axios to call the Jira REST API
  console.log(`[Jira Sync] MOCK: Syncing ticket ${ticket.ticketCode} to Jira.`);
  return { success: true, jiraId: `JIRA-${ticket.id}` };
};

const syncToServiceNow = async (ticket) => {
  // In a real scenario, this would use Axios to call ServiceNow API
  console.log(`[ServiceNow Sync] MOCK: Syncing ticket ${ticket.ticketCode} to ServiceNow.`);
  return { success: true, snId: `SNOW-${ticket.id}` };
};

module.exports = {
  syncToJira,
  syncToServiceNow
};
