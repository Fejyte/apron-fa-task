export async function pollApifyRun(runId: string, token: string, maxWaitMs = 45000): Promise<any> {
  const startTime = Date.now();
  const waitMs = 3000;

  while (Date.now() - startTime < maxWaitMs) {
    const res = await fetch(`https://api.apify.com/v2/actor-runs/${runId}?token=${token}`);
    
    if (!res.ok) {
      throw new Error(`Failed to check run status: ${res.statusText}`);
    }

    const data = await res.json();
    const status = data.data.status;

    if (status === 'SUCCEEDED') {
      const defaultDatasetId = data.data.defaultDatasetId;
      const dataRes = await fetch(`https://api.apify.com/v2/datasets/${defaultDatasetId}/items?token=${token}`);
      if (!dataRes.ok) throw new Error('Failed to fetch dataset items');
      const items = await dataRes.json();
      return items;
    } else if (status === 'FAILED' || status === 'ABORTED' || status === 'TIMED-OUT') {
      throw new Error(`Run ended with status: ${status}`);
    }

    // Wait and poll again
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }

  throw new Error('Polling timed out');
}
