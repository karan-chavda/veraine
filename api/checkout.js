import { checkout } from "../server/orders.js";
import { store } from "../server/private-store.js";
export default checkout(store);
