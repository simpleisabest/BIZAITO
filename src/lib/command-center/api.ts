import { commandCenterJsonDenied, requireCommandCenter } from "./guard";

/**
 * 모든 커맨드 센터 API 라우트가 화면과 동일한 인증을 통과하도록 강제한다.
 * 화면만 막고 API가 열려 있는 구멍을 만들지 않기 위한 단일 진입점이다.
 */
export async function commandCenterApiGuard(): Promise<Response | null> {
  try {
    await requireCommandCenter();
    return null;
  } catch (error) {
    return commandCenterJsonDenied(error);
  }
}
