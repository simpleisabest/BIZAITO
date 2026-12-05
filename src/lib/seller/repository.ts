import type {
  SellerInquiryMessage,
  SellerInquiryThread,
  SellerProduct,
  SellerProductStatus,
  SellerReview,
} from "./domain";

/**
 * 셀러 셀프 입점 저장소 포트.
 *
 * 운영은 Supabase(서비스 롤) 어댑터를 쓰고, Supabase 환경변수가 없거나 DB가 아직
 * 준비되지 않았을 때는 프로세스 메모리 어댑터로 떨어진다. 메모리 어댑터는 화면·
 * 플로우 검수용이며 서버가 재시작되면 사라진다(운영 데이터 보관 금지).
 */
export interface SellerRepository {
  createProduct(product: SellerProduct): Promise<SellerProduct>;
  findProductBySlug(slug: string): Promise<SellerProduct | null>;
  listProducts(options?: { status?: SellerProductStatus; limit?: number }): Promise<SellerProduct[]>;
  listProductsBySeller(email: string): Promise<SellerProduct[]>;
  updateProduct(id: string, patch: Partial<SellerProduct>): Promise<SellerProduct>;
  countSellerProducts(email: string): Promise<{ free: number; total: number }>;

  addReport(input: { productSlug: string; reason: string; reporterHash: string }): Promise<number>;
  recordDownload(input: { productSlug: string; buyerEmail: string }): Promise<void>;
  hasDownloaded(productSlug: string, buyerEmail: string): Promise<boolean>;

  createThread(thread: SellerInquiryThread): Promise<SellerInquiryThread>;
  findThread(id: string): Promise<SellerInquiryThread | null>;
  listThreads(input: {
    productSlug?: string;
    buyerEmail?: string;
    sellerEmail?: string;
    limit?: number;
  }): Promise<SellerInquiryThread[]>;
  updateThread(id: string, patch: Partial<Pick<SellerInquiryThread, "status" | "updatedAt">>): Promise<void>;
  addMessage(message: SellerInquiryMessage): Promise<SellerInquiryMessage>;
  listMessages(threadId: string): Promise<SellerInquiryMessage[]>;

  createReview(review: SellerReview): Promise<{ review: SellerReview; duplicate: boolean }>;
  listReviews(productSlug: string): Promise<SellerReview[]>;
  countReviews(productSlugs: readonly string[]): Promise<Record<string, { count: number; ratingSum: number }>>;
}

export function hasSupabaseSellerBackend() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

type SellerGlobal = typeof globalThis & {
  __bizaitoSellerMemory?: MemorySellerState;
  __bizaitoSellerRepository?: SellerRepository;
};

type MemorySellerState = {
  products: Map<string, SellerProduct>;
  threads: Map<string, SellerInquiryThread>;
  messages: SellerInquiryMessage[];
  reviews: SellerReview[];
  reports: { productSlug: string; reporterHash: string; createdAt: string }[];
  downloads: { productSlug: string; buyerEmail: string; createdAt: string }[];
};

function memoryState(): MemorySellerState {
  const globalStore = globalThis as SellerGlobal;
  if (!globalStore.__bizaitoSellerMemory) {
    globalStore.__bizaitoSellerMemory = {
      products: new Map(),
      threads: new Map(),
      messages: [],
      reviews: [],
      reports: [],
      downloads: [],
    };
  }
  return globalStore.__bizaitoSellerMemory;
}

export class MemorySellerRepository implements SellerRepository {
  async createProduct(product: SellerProduct) {
    const state = memoryState();
    if (state.products.has(product.slug)) throw new Error("slug_collision");
    state.products.set(product.slug, product);
    return product;
  }

  async findProductBySlug(slug: string) {
    return memoryState().products.get(slug) ?? null;
  }

  async listProducts(options: { status?: SellerProductStatus; limit?: number } = {}) {
    const items = [...memoryState().products.values()]
      .filter((product) => (options.status ? product.status === options.status : true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return options.limit ? items.slice(0, options.limit) : items;
  }

  async listProductsBySeller(email: string) {
    const needle = email.trim().toLowerCase();
    return [...memoryState().products.values()]
      .filter((product) => product.sellerEmail === needle)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async updateProduct(id: string, patch: Partial<SellerProduct>) {
    const state = memoryState();
    for (const [slug, product] of state.products) {
      if (product.id !== id) continue;
      const next = { ...product, ...patch, updatedAt: patch.updatedAt ?? new Date().toISOString() };
      state.products.set(slug, next);
      return next;
    }
    throw new Error("product_not_found");
  }

  async countSellerProducts(email: string) {
    const items = await this.listProductsBySeller(email);
    return { free: items.filter((product) => product.priceKrw === 0).length, total: items.length };
  }

  async addReport(input: { productSlug: string; reason: string; reporterHash: string }) {
    const state = memoryState();
    const exists = state.reports.some(
      (report) => report.productSlug === input.productSlug && report.reporterHash === input.reporterHash,
    );
    if (!exists) {
      state.reports.push({ ...input, createdAt: new Date().toISOString() });
    }
    return state.reports.filter((report) => report.productSlug === input.productSlug).length;
  }

  async recordDownload(input: { productSlug: string; buyerEmail: string }) {
    memoryState().downloads.push({ ...input, buyerEmail: input.buyerEmail.toLowerCase(), createdAt: new Date().toISOString() });
  }

  async hasDownloaded(productSlug: string, buyerEmail: string) {
    const email = buyerEmail.trim().toLowerCase();
    return memoryState().downloads.some(
      (download) => download.productSlug === productSlug && download.buyerEmail === email,
    );
  }

  async createThread(thread: SellerInquiryThread) {
    memoryState().threads.set(thread.id, thread);
    return thread;
  }

  async findThread(id: string) {
    return memoryState().threads.get(id) ?? null;
  }

  async listThreads(input: { productSlug?: string; buyerEmail?: string; sellerEmail?: string; limit?: number }) {
    const items = [...memoryState().threads.values()]
      .filter((thread) => (input.productSlug ? thread.productSlug === input.productSlug : true))
      .filter((thread) => (input.buyerEmail ? thread.buyerEmail === input.buyerEmail.toLowerCase() : true))
      .filter((thread) => (input.sellerEmail ? thread.sellerEmail === input.sellerEmail.toLowerCase() : true))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return input.limit ? items.slice(0, input.limit) : items;
  }

  async updateThread(id: string, patch: Partial<Pick<SellerInquiryThread, "status" | "updatedAt">>) {
    const state = memoryState();
    const thread = state.threads.get(id);
    if (!thread) return;
    state.threads.set(id, { ...thread, ...patch });
  }

  async addMessage(message: SellerInquiryMessage) {
    memoryState().messages.push(message);
    return message;
  }

  async listMessages(threadId: string) {
    return memoryState()
      .messages.filter((message) => message.threadId === threadId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async createReview(review: SellerReview) {
    const state = memoryState();
    const duplicate = state.reviews.some(
      (item) => item.productSlug === review.productSlug && item.buyerEmail === review.buyerEmail,
    );
    if (!duplicate) state.reviews.push(review);
    return { review, duplicate };
  }

  async listReviews(productSlug: string) {
    return memoryState()
      .reviews.filter((review) => review.productSlug === productSlug)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async countReviews(productSlugs: readonly string[]) {
    const result: Record<string, { count: number; ratingSum: number }> = {};
    for (const review of memoryState().reviews) {
      if (!productSlugs.includes(review.productSlug)) continue;
      const current = result[review.productSlug] ?? { count: 0, ratingSum: 0 };
      result[review.productSlug] = { count: current.count + 1, ratingSum: current.ratingSum + review.rating };
    }
    return result;
  }
}

export async function getSellerRepository(): Promise<SellerRepository> {
  const globalStore = globalThis as SellerGlobal;
  if (globalStore.__bizaitoSellerRepository) return globalStore.__bizaitoSellerRepository;

  const repository: SellerRepository = hasSupabaseSellerBackend()
    ? new (await import("./supabase-repository")).SupabaseSellerRepository()
    : new MemorySellerRepository();

  globalStore.__bizaitoSellerRepository = repository;
  return repository;
}

/** 테스트에서 저장소를 갈아끼울 때 사용한다. */
export function setSellerRepository(repository: SellerRepository | undefined) {
  (globalThis as SellerGlobal).__bizaitoSellerRepository = repository;
}
