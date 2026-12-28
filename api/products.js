import { catalog } from "../server/products.js";
import { store } from "../server/private-store.js";
export default catalog(store);
