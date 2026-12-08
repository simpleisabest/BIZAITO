import type { StoreDownload, StoreOrder, StoreOrderEvent } from "./domain";

export type StoreOrderPatch = Partial<
  Pick<StoreOrder, "status" | "pgProvider" | "pgPaymentId" | "paidAt" | "refundReason" | "isTest" | "updatedAt">
>;

/**
 * 주문·다운로드 저장소 포트.
 *
 * 운영은 Supabase(서비스 롤) 어댑터를 쓰고, Supabase 환경변수가 없을 때는
 * 프로세스 메모리 어댑터로 떨어진다. 메모리 어댑터는 화면·플로우 검수용이며
 * 서버가 재시작되면 사라진다(운영 사용 금지).
 */
export interface StoreRepository {
  createOrder(order: StoreOrder): Promise<StoreOrder>;
  findOrderById(id: string): Promise<StoreOrder | null>;
  findOrderByNo(orderNo: string): Promise<StoreOrder | null>;
  findOrderByPaymentId(paymentId: string): Promise<StoreOrder | null>;
  updateOrder(id: string, patch: StoreOrderPatch): Promise<StoreOrder>;
  addEvent(event: StoreOrderEvent): Promise<void>;
  listEvents(orderId: string): Promise<StoreOrderEvent[]>;

  createDownload(download: StoreDownload): Promise<StoreDownload>;
  findDownloadByHash(tokenHash: string): Promise<StoreDownload | null>;
  listDownloadsByOrder(orderId: string): Promise<StoreDownload[]>;
  /** 사용 횟수를 1 늘린다. 이미 한도에 도달했으면 null. */
  incrementDownloadUse(id: string, ip: string | null): Promise<StoreDownload | null>;
}

export function hasSupabaseStoreBackend() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

type StoreGlobal = typeof globalThis & {
  __bizaitoStoreMemory?: MemoryStoreState;
  __bizaitoStoreRepository?: StoreRepository;
};

type MemoryStoreState = {
  orders: Map<string, StoreOrder>;
  downloads: Map<string, StoreDownload>;
  events: StoreOrderEvent[];
};

function memoryState(): MemoryStoreState {
  const globalStore = globalThis as StoreGlobal;
  if (!globalStore.__bizaitoStoreMemory) {
    globalStore.__bizaitoStoreMemory = {
      orders: new Map(),
      downloads: new Map(),
      events: [],
    };
  }
  return globalStore.__bizaitoStoreMemory;
}

export class MemoryStoreRepository implements StoreRepository {
  async createOrder(order: StoreOrder) {
    const state = memoryState();
    if (state.orders.has(order.orderNo)) throw new Error("order_no_collision");
    state.orders.set(order.orderNo, order);
    return order;
  }

  async findOrderById(id: string) {
    for (const order of memoryState().orders.values()) {
      if (order.id === id) return order;
    }
    return null;
  }

  async findOrderByNo(orderNo: string) {
    return memoryState().orders.get(orderNo) ?? null;
  }

  async findOrderByPaymentId(paymentId: string) {
    for (const order of memoryState().orders.values()) {
      if (order.pgPaymentId === paymentId) return order;
    }
    return null;
  }

  async updateOrder(id: string, patch: StoreOrderPatch) {
    const state = memoryState();
    for (const [orderNo, order] of state.orders) {
      if (order.id !== id) continue;
      const next = { ...order, ...patch };
      state.orders.set(orderNo, next);
      return next;
    }
    throw new Error("order_not_found");
  }

  async addEvent(event: StoreOrderEvent) {
    memoryState().events.push(event);
  }

  async listEvents(orderId: string) {
    return memoryState().events.filter((event) => event.orderId === orderId);
  }

  async createDownload(download: StoreDownload) {
    memoryState().downloads.set(download.tokenHash, download);
    return download;
  }

  async findDownloadByHash(tokenHash: string) {
    return memoryState().downloads.get(tokenHash) ?? null;
  }

  async listDownloadsByOrder(orderId: string) {
    return [...memoryState().downloads.values()].filter((download) => download.orderId === orderId);
  }

  async incrementDownloadUse(id: string, ip: string | null) {
    const state = memoryState();
    for (const [hash, download] of state.downloads) {
      if (download.id !== id) continue;
      if (download.usedCount >= download.maxUses) return null;
      const next = { ...download, usedCount: download.usedCount + 1, lastIp: ip };
      state.downloads.set(hash, next);
      return next;
    }
    return null;
  }
}

export async function getStoreRepository(): Promise<StoreRepository> {
  const globalStore = globalThis as StoreGlobal;
  if (globalStore.__bizaitoStoreRepository) return globalStore.__bizaitoStoreRepository;

  const repository: StoreRepository = hasSupabaseStoreBackend()
    ? new (await import("./supabase-repository")).SupabaseStoreRepository()
    : new MemoryStoreRepository();

  globalStore.__bizaitoStoreRepository = repository;
  return repository;
}

/** 테스트에서 저장소를 갈아끼울 때 사용한다. */
export function setStoreRepository(repository: StoreRepository | undefined) {
  (globalThis as StoreGlobal).__bizaitoStoreRepository = repository;
}
