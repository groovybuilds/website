import {handleLiveCheckout} from '../../../../lib/shop/production-handlers.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request){return handleLiveCheckout(request);}
