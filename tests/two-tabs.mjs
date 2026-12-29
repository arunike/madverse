// Just the two-tab part of counters-ui.mjs, quick enough for CI.
Object.assign(process.env,{FAST:'1',ONLY:'tabs'});
await import('./counters-ui.mjs');
