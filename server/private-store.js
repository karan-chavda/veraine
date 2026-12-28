import { get, put, del, BlobPreconditionFailedError } from "@vercel/blob";
import { lookbook } from "./lookbook.js";

const file = (key) => key + ".json";
export const store = {
  async read(key) {
    const result = await get(file(key), { access: "private", useCache: false });
    if (!result) return { data: null, etag: null };
    if (result.statusCode !== 200) throw Error("Storage read failed");
    return {
      data: await new Response(result.stream).json(),
      etag: result.blob.etag,
    };
  },
  async write(key, data, etag) {
    try {
      if (!data) await del(file(key), { ifMatch: etag });
      else
        await put(file(key), JSON.stringify(data), {
          access: "private",
          addRandomSuffix: false,
          contentType: "application/json",
          ...(etag
            ? { ifMatch: etag, allowOverwrite: true }
            : { allowOverwrite: false }),
        });
      return true;
    } catch (error) {
      if (
        error instanceof BlobPreconditionFailedError ||
        /already exists/i.test(error.message)
      )
        return false;
      throw error;
    }
  },
};
export default lookbook(store);
