// Answers 200 with its headers and a first chunk, then drops the connection
// before the body completes: a network failure while the body is read.
// `/` streams the body (chunked); `/length` declares a Content-Length it never sends.
import { createServer } from "node:http";

createServer((request, response) => {
  const headers = { "content-type": "text/plain" };
  if (request.url === "/length") headers["content-length"] = "1000";
  response.writeHead(200, headers);
  response.write("first chunk\n");
  setTimeout(() => response.socket?.destroy(), 500);
}).listen(3000, () => console.log("listening on :3000"));
