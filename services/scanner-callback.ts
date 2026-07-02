type Callback = (sn: string) => void;
let pending: Callback | null = null;

export const registerScanCallback = (cb: Callback) => { pending = cb; };
export const resolveScan = (sn: string) => { pending?.(sn); pending = null; };
export const cancelScan = () => { pending = null; };
