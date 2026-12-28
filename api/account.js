import { account } from "../server/session.js";
import { store } from "../server/private-store.js";
export default account(store, false);
