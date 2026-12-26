import { onRequest } from "../functions/_middleware.js";

// Exact route: http://dieight.com/ . No other hostname, path or scheme.
export default {
  fetch(request) {
    return onRequest({
      request,
      next: () => Response.redirect("https://dieight.com/", 301),
    });
  },
};
