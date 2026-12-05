import { register } from "node:module";
import { pathToFileURL } from "node:url";

// 소스는 번들러(Next) 기준의 확장자 없는 상대 import를 쓴다.
// node --experimental-strip-types 로 같은 파일을 테스트할 때만 .ts 확장자를 붙여 해석한다.
register(new URL("./ts-extension-resolver.mjs", import.meta.url), pathToFileURL("./"));
