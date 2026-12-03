<template>
  <LayoutsMarketplace>
    <Container wide :addTopBottomPadding="false" class="relative py-8 sm:py-10">
      <header class="flex flex-wrap items-end justify-between gap-5">
        <div class="min-w-0">
          <h1 class="text-2xl font-semibold tracking-tight text-content sm:text-3xl">
            <template v-if="search">Search results for <span class="text-brand">{{ search }}</span></template>
            <template v-else>Browse {{ headingName }}</template>
          </h1>
          <UiBreadcrumbs class="mt-2" :model="breadcrumbItems" />
        </div>

        <div class="flex w-full flex-col gap-3 sm:w-auto sm:min-w-56 sm:flex-row sm:items-end">
          <FormSelect
            label="Sort by"
            :options="sortOptions"
            :selectedOption="selectedSortOption"
            @update:selectedOption="onSortChanged"
            extraClass="w-full sm:min-w-56"
          />
          <UiButton v-if="!sortMode" variant="outline" class="w-full whitespace-nowrap sm:w-auto" @click="productFilters.changeCategory">
            Change category
          </UiButton>
          <UiButton
            v-if="hasAppliedFilters"
            variant="outline"
            class="w-full whitespace-nowrap sm:w-auto"
            @click="clearFilters"
          >
            Clear filters
          </UiButton>
          <UiButton variant="outline" class="w-full lg:hidden sm:w-auto" @click="openDialog = true">
            <span class="inline-flex items-center gap-2">
              <UiIcon name="filter" size="sm" />
              Filters
            </span>
          </UiButton>
        </div>
      </header>

      <div class="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside class="hidden w-1/4 shrink-0 self-start lg:sticky lg:top-20 lg:block">
          <div class="relative">
            <div
              ref="filterScrollArea"
              class="filter-sidebar-scroll max-h-[calc(100vh-6rem)] overflow-y-auto rounded-ui border border-ui-border bg-surface p-4"
              @scroll="updateFilterScrollCue"
            >
              <Filter :loading="isBootstrapping || isLoading" @filter-changed="onFilterChanged" />
            </div>
            <div
              v-if="showFilterFade"
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-0 bottom-0 h-8 rounded-b-ui bg-gradient-to-t from-surface to-transparent"
            />
          </div>
        </aside>

        <main class="min-w-0 flex-1">
          <div v-if="isLoading" class="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            <ProductsCard v-for="n in 12" :key="`skeleton-${n}`" :skeleton="true" />
          </div>

          <div v-else-if="error" class="py-8">
            <UiResponse
              status="error"
              title="Products unavailable"
              :description="error"
              action-label="Try again"
              @action="retryFetch"
            />
          </div>

          <div v-else-if="!hasProducts" class="rounded-ui border border-ui-border bg-surface px-6 py-12 text-center sm:px-10">
            <span class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
              <UiIcon name="search" size="lg" />
            </span>
            <p class="text-xs font-semibold uppercase tracking-widest text-brand">No results</p>
            <h2 class="mt-2 text-xl font-semibold text-content">No products found</h2>
            <p class="mx-auto mt-2 max-w-lg text-sm text-content-muted">
              <template v-if="search">
                No products match your search for "{{ search }}". Try different keywords or browse categories.
              </template>
              <template v-else>
                <template v-if="isRoomOverview">
                  There are no products in this room that match your filters. Try clearing filters or browsing another category.
                </template>
                <template v-else>
                  We couldn't find any products in this category. Try adjusting your filters or browse other categories.
                </template>
              </template>
            </p>
            <div class="mt-6 flex flex-wrap justify-center gap-3">
              <UiButton v-if="hasAppliedFilters" variant="outline" @click="clearFilters">
                {{ search ? 'Clear search' : 'Clear filters' }}
              </UiButton>
              <UiButton variant="primary" @click="productFilters.changeCategory">
                Browse categories
              </UiButton>
            </div>
          </div>

          <template v-else>
            <p class="mb-4 text-sm text-content-muted" aria-live="polite">
              Showing {{ products.length }} product{{ products.length !== 1 ? 's' : '' }}
            </p>
            <div v-if="isRoomOverview" class="space-y-10">
              <section v-for="section in roomSections" :key="section.category.id">
                <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 class="text-xl font-semibold text-content">
                    {{ section.category.name }}
                    <span class="text-base font-normal text-content-muted">({{ section.category.product_count }})</span>
                  </h2>
                  <UiButton
                    variant="outline"
                    size="sm"
                    :to="{
                      path: '/marketplace/products',
                      query: {
                        ...(route.query.location ? { location: route.query.location } : {}),
                        location_id: roomLocationId,
                        ...(section.category.slug ? { category: section.category.slug } : {}),
                        category_id: section.category.id,
                        per_page: Math.max(section.category.product_count, 30)
                      }
                    }"
                  >
                    See all {{ section.category.name }} in {{ roomName }}
                    <UiIcon name="arrow-right" size="sm" />
                  </UiButton>
                </header>
                <ul class="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  <ProductsCard
                    v-for="product in section.products"
                    :key="product.id"
                    :slug="product.slug"
                    :name="product.name"
                    :price="product.price"
                    :discountPrice="product.previous_price"
                    :image="product.images && product.images.length ? product.images[0].url : ''"
                    :rating="product.average_rating || product.rating"
                    :reviewCount="product.review_count || product.reviews_count || 0"
                    :salesCount="product.sales_count || 0"
                    :locations="product.locations"
                    :skeleton="false"
                  />
                </ul>
              </section>
            </div>
            <ul v-else class="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              <ProductsCard
                v-for="product in products"
                :key="product.id"
                :slug="product.slug"
                :name="product.name"
                :price="product.price"
                :discountPrice="product.previous_price"
                :image="product.images && product.images.length ? product.images[0].url : ''"
                :rating="product.average_rating || product.rating"
                :reviewCount="product.review_count || product.reviews_count || 0"
                :salesCount="product.sales_count || 0"
                :locations="product.locations"
                :skeleton="false"
              />
            </ul>
          </template>

          <nav v-if="hasProducts && !isLoading && !error && !isRoomOverview" aria-label="Product pages" class="mt-10 flex justify-center">
            <div class="inline-flex items-center gap-1 rounded-ui border border-ui-border bg-surface p-1">
              <button
                type="button"
                aria-label="Previous page"
                @click="prev"
                :disabled="isLoading || currentPage <= 1"
                class="grid h-9 w-9 place-items-center rounded-ui-sm text-content transition-colors duration-ui hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UiIcon name="chevron-left" size="sm" />
              </button>
              <button
                v-for="page in pageNumbers"
                :key="page"
                type="button"
                @click="onPageChanged(page)"
                :disabled="isLoading || page === currentPage"
                :aria-current="page === currentPage ? 'page' : undefined"
                class="grid h-9 min-w-9 place-items-center rounded-ui-sm px-2 text-sm transition-colors duration-ui disabled:cursor-default"
                :class="page === currentPage ? 'bg-brand font-semibold text-brand-foreground' : 'text-content hover:bg-surface-muted'"
              >
                {{ page }}
              </button>
              <button
                type="button"
                aria-label="Next page"
                @click="next"
                :disabled="isLoading || !pagination || pagination.current_page >= pagination.last_page"
                class="grid h-9 w-9 place-items-center rounded-ui-sm text-content transition-colors duration-ui hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UiIcon name="chevron-right" size="sm" />
              </button>
            </div>
          </nav>
        </main>
      </div>

      <ModalsDrawer
        okText="Apply"
        :scrollable="true"
        :footerButtons="true"
        :openDialog="openDialog"
        @close-drawer="openDialog = false"
        @ok="openDialog = false"
      >
        <template #title>Filters</template>
        <div class="h-full">
          <Filter :loading="isBootstrapping || isLoading" @filter-changed="onFilterChanged" />
        </div>
      </ModalsDrawer>
    </Container>
  </LayoutsMarketplace>
</template>
<script setup lang="ts">
useHead({
  title: 'Browse Products | Kafinta',
  meta: [
    { name: 'description', content: 'Browse and shop products from various categories on Kafinta marketplace' }
  ]
});

import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { LocationQuery } from "vue-router";
import { useProductFilters } from "@/composables/useProductFilters";
import { useFiltersStore } from '~/stores/filters';
import { useMarketplaceBreadcrumbs } from '@/composables/useMarketplaceBreadcrumbs';
import { useProductsApi } from '~/composables/useProductsApi';
import { useCustomFetch } from '~/composables/useCustomFetch';

interface ProductFilterInput {
  query?: string;
  location_id?: string | number | Array<string | number>;
  min_price?: string | number;
  max_price?: string | number;
  attributes?: Record<string, string | string[] | { min?: string; max?: string }>;
}

interface ProductsApiResponse {
  status?: string;
  message?: string;
  data?: unknown;
}

interface RoomCategory {
  id: number;
  name: string;
  slug?: string;
  product_count: number;
}

interface RoomCategoriesResponse {
  data?: {
    categories?: RoomCategory[];
  };
}

interface RoomCategoryProductsResponse {
  data?: {
    products?: any[];
    filters?: {
      available_attributes?: any[];
      available_locations?: Array<{ id: number; name: string }>;
      price_range?: { min?: number; max?: number };
    };
  };
}

interface RoomProductSection {
  category: RoomCategory;
  products: any[];
}

const route = useRoute();
const router = useRouter();
const filtersStore = useFiltersStore();
const productFilters = useProductFilters();
const productsApi = useProductsApi();
const { products, pagination, filters: apiFilters, isLoading, error, fetchProducts: fetchProductsApi } = productsApi;
const openDialog = ref(false);
const selectedAttributes = ref({});
const roomSections = ref<RoomProductSection[]>([]);
const isBootstrapping = ref(true);
const roomCategoryCache = new Map<string, RoomCategory[]>();
const filterScrollArea = ref<HTMLElement | null>(null);
const showFilterFade = ref(false);
let filterResizeObserver: ResizeObserver | null = null;

function updateFilterScrollCue() {
  const element = filterScrollArea.value;
  showFilterFade.value = Boolean(
    element &&
    element.scrollTop + element.clientHeight < element.scrollHeight - 1
  );
}

onMounted(async () => {
  await nextTick();
  updateFilterScrollCue();

  const element = filterScrollArea.value;
  if (element && typeof ResizeObserver !== 'undefined') {
    filterResizeObserver = new ResizeObserver(updateFilterScrollCue);
    filterResizeObserver.observe(element);
    if (element.firstElementChild) {
      filterResizeObserver.observe(element.firstElementChild);
    }
  }
});

onUnmounted(() => {
  filterResizeObserver?.disconnect();
});

watch([isBootstrapping, isLoading, apiFilters], async () => {
  await nextTick();
  updateFilterScrollCue();
});

const search = computed(() => route.query.query ? String(route.query.query) : '');
const sortMode = computed(() => {
  const sort = route.query.sort;
  return sort === 'top' || sort === 'trending' || sort === 'featured' ? sort : '';
});
const selectedSortOption = computed(() => sortMode.value || 'default');
const sortOptions = [
  { label: 'Default browsing', value: 'default' },
  { label: 'Top products', value: 'top' },
  { label: 'Trending products', value: 'trending' },
  { label: 'Featured products', value: 'featured' }
];
const categoryOptions = computed(() => [
  { label: 'All categories', value: '' },
  ...filtersStore.categories.map((category) => ({ label: category.name, value: category.slug || String(category.id) }))
]);
const locationOptions = computed(() => [
  { label: 'All locations', value: '' },
  ...filtersStore.locations.map((location) => ({ label: location.name, value: location.slug || String(location.id) }))
]);
const selectedCategoryOption = computed(() => {
  if (route.query.category) return route.query.category
  const category = filtersStore.categories.find(item => String(item.id) === String(route.query.category_id || ''))
  return category?.slug || String(route.query.category_id || '')
})
const selectedLocationOption = computed(() => {
  if (route.query.location) return route.query.location
  const rawLocationId = route.query['location_id[]'] || route.query.location_id
  const locationId = Array.isArray(rawLocationId) ? rawLocationId[0] : rawLocationId
  const location = filtersStore.locations.find(item => String(item.id) === String(locationId || ''))
  return location?.slug || String(locationId || '')
})
function getRouteLocationIds() {
  const rawLocationIds = route.query['location_id[]'] || route.query.location_id
  const locationIds = Array.isArray(rawLocationIds)
    ? rawLocationIds
    : rawLocationIds ? [rawLocationIds] : []

  return locationIds.filter((id): id is string => typeof id === 'string')
}
const roomLocationId = computed(() => {
  const locationIds = getRouteLocationIds()

  if (locationIds.length === 1 && /^\d+$/.test(String(locationIds[0]))) {
    return String(locationIds[0])
  }

  if (locationIds.length > 1) return ''

  const locationSlug = typeof route.query.location === 'string' ? route.query.location : ''
  return String(filtersStore.locations.find(item => item.slug === locationSlug)?.id || '')
})
const roomName = computed(() => {
  const location = filtersStore.locations.find(item => String(item.id) === roomLocationId.value)
  return location?.name || 'this room'
})
const isRoomOverview = computed(() => Boolean(
  roomLocationId.value &&
  !route.query.category &&
  !route.query.category_id &&
  !route.query.subcategory &&
  !search.value &&
  !sortMode.value
))
const currentPage = computed(() => Number(route.query.page || 1));
const hasProducts = computed(() => products.value && products.value.length > 0);
const hasAppliedFilters = computed(() =>
  Object.keys(route.query).some(key =>
    key === 'query' ||
    key === 'min_price' ||
    key === 'max_price' ||
    key.startsWith('attributes[')
  ) || (
    !isRoomOverview.value &&
    Boolean(route.query.location_id || route.query['location_id[]'] || route.query.location)
  )
);
function parseAttributesFromQuery(query: LocationQuery) {
  const selected: Record<string, string | string[]> = {};
  Object.entries(query).forEach(([key, value]) => {
    if (typeof key === 'string' && key.startsWith('attributes[') && typeof value === 'string') {
      selected[key] = value;
    } else if (typeof key === 'string' && key.startsWith('attributes[') && Array.isArray(value)) {
      selected[key] = value.filter((item): item is string => typeof item === 'string');
    }
  });
  return selected;
}

function buildQueryFromFilters(filters: ProductFilterInput) {
  const query: Record<string, any> = {
    ...route.query,
    page: 1
  };

  // Always preserve the current category/subcategory context
  if (route.query.category) query.category = route.query.category;
  if (route.query.category_id) query.category_id = route.query.category_id;
  if (route.query.subcategory) query.subcategory = route.query.subcategory;

  // Search
  if (filters.query) query.query = filters.query;
  else delete query.query;

  // Update the location filter only when the filter form supplies one.
  if (Object.prototype.hasOwnProperty.call(filters, 'location_id')) {
    if (Array.isArray(filters.location_id)) {
      query['location_id[]'] = filters.location_id.map(String)
      delete query.location_id
      delete query.location
    } else if (filters.location_id) {
      query.location_id = filters.location_id
      delete query['location_id[]']
      delete query.location
    } else {
      delete query.location_id
      delete query['location_id[]']
      delete query.location
    }
  }

  // Price filters
  if (filters.min_price) query.min_price = filters.min_price;
  else delete query.min_price;
  if (filters.max_price) query.max_price = filters.max_price;
  else delete query.max_price;

  // Remove old attribute filters
  Object.keys(query).forEach((key) => {
    if (key.startsWith('attributes[')) {
      delete query[key];
    }
  });

  if (filters.attributes) {
    Object.entries(filters.attributes).forEach(([attributeId, value]) => {
      if (Array.isArray(value)) {
        if (value.length) query[`attributes[${attributeId}][]`] = value.map(String);
      } else if (value && typeof value === 'object') {
        if (value.min) query[`attributes[${attributeId}][min]`] = value.min;
        if (value.max) query[`attributes[${attributeId}][max]`] = value.max;
      } else if (value !== undefined && value !== null && value !== '') {
        query[`attributes[${attributeId}]`] = String(value);
      }
    });
  }

  return query;
}

async function onFilterChanged(filters: ProductFilterInput) {
  const query = buildQueryFromFilters(filters);
  await router.push({ query });
}

async function onPageChanged(page: number) {
  const query = { ...route.query, page };
  await router.push({ query });
}

async function onCategorySelectChanged(value: string) {
  const query: Record<string, any> = { ...route.query, page: 1 };
  delete query.subcategory;
  delete query.sort;
  Object.keys(query).forEach((key) => {
    if (key.startsWith('attributes[')) delete query[key];
  });

  if (value) {
    const category = filtersStore.categories.find(item =>
      item.slug === value || String(item.id) === value
    );
    query.category = category?.slug || value;
    query.category_id = category?.id || value;
  } else {
    delete query.category;
    delete query.category_id;
  }

  await router.push({ query });
}

async function onLocationSelectChanged(value: string) {
  const query: Record<string, any> = { ...route.query, page: 1 };
  delete query.sort;

  if (value) {
    const location = filtersStore.locations.find(item =>
      item.slug === value || String(item.id) === value
    );
    query.location = location?.slug || value;
    query.location_id = location?.id || value;
    delete query['location_id[]']
  } else {
    delete query.location;
    delete query.location_id;
    delete query['location_id[]']
  }

  await router.push({ query });
}

async function onSortChanged(value: string | number) {
  const sortValue = String(value);
  const query: Record<string, any> = { ...route.query, page: 1 };

  delete query.query;
  delete query.category;
  delete query.category_id;
  delete query.subcategory;
  delete query.location;
  delete query.location_id;
  delete query['location_id[]'];

  Object.keys(query).forEach((key) => {
    if (key.startsWith('attributes[')) {
      delete query[key];
    }
  });

  if (sortValue === 'default') {
    delete query.sort;
    await router.push({ query });
    return;
  }

  query.sort = sortValue;
  await router.push({ query });
}

function getInitialFilters() {
  return {
    query: search.value,
    location_id: route.query['location_id[]'] || route.query.location_id || '',
    min_price: route.query.min_price || '',
    max_price: route.query.max_price || '',
    attributes: parseAttributesFromQuery(route.query)
  };
}

function clearFilters() {
  const query = {
    ...(route.query.category_id ? { category_id: route.query.category_id } : {}),
    ...(route.query.category ? { category: route.query.category } : {}),
    ...(route.query.subcategory ? { subcategory: route.query.subcategory } : {}),
    ...(isRoomOverview.value && route.query.location_id ? { location_id: route.query.location_id } : {}),
    ...(isRoomOverview.value && route.query['location_id[]'] ? { 'location_id[]': route.query['location_id[]'] } : {}),
    ...(isRoomOverview.value && route.query.location ? { location: route.query.location } : {}),
    ...(route.query.per_page ? { per_page: route.query.per_page } : {})
  };
  return router.replace({ path: route.path, query });
}

async function loadRoomSections(locationId: string) {
  roomSections.value = []
  products.value = []
  apiFilters.value = null

  let categories = roomCategoryCache.get(locationId)
  if (!categories) {
    const response = await useCustomFetch<RoomCategoriesResponse>(
      `/api/locations/${locationId}/categories`
    )
    categories = response?.data?.categories
    if (!Array.isArray(categories)) {
      throw new Error('The room categories response was invalid.')
    }
    roomCategoryCache.set(locationId, categories)
  }

  const selectedAttributes = parseAttributesFromQuery(route.query)
  const sectionResults = await Promise.all(categories.map(async (category) => {
    const params: Record<string, any> = {
      category_id: category.id,
      per_page: 6
    }
    if (route.query.min_price) params.min_price = route.query.min_price
    if (route.query.max_price) params.max_price = route.query.max_price
    Object.assign(params, selectedAttributes)

    const response = await useCustomFetch<RoomCategoryProductsResponse>(
      `/api/locations/${locationId}/products`,
      { params }
    )
    const sectionProducts = response?.data?.products
    if (!Array.isArray(sectionProducts)) {
      throw new Error(`The product response for ${category.name} was invalid.`)
    }

    return {
      category,
      products: sectionProducts,
      filters: response.data?.filters
    }
  }))

  roomSections.value = sectionResults
    .filter(section => section.products.length > 0)
    .map(({ category, products: sectionProducts }) => ({
      category,
      products: sectionProducts
    }))
  products.value = roomSections.value.flatMap(section => section.products)

  const attributesById = new Map<number, any>()
  const priceRanges = sectionResults
    .map(section => section.filters?.price_range)
    .filter((range): range is { min?: number; max?: number } => Boolean(range))
  for (const section of sectionResults) {
    for (const attribute of section.filters?.available_attributes || []) {
      if (attribute.is_filterable !== true) continue

      const existing = attributesById.get(attribute.id)
      if (!existing) {
        attributesById.set(attribute.id, { ...attribute })
        continue
      }

      const values = new Map([
        ...(existing.values || []),
        ...(attribute.values || [])
      ].map(value => [value.id, value]))
      existing.values = Array.from(values.values())
    }
  }

  apiFilters.value = {
    available_attributes: Array.from(attributesById.values()),
    price_range: priceRanges.length
      ? {
          min: Math.min(...priceRanges.map(range => range.min ?? 0)),
          max: Math.max(...priceRanges.map(range => range.max ?? 0))
        }
      : null
  }
  pagination.value = null
}

async function retryFetch() {
  await loadProducts(true);
}

const loadProducts = async (ensureData = true) => {
  isLoading.value = true;
  error.value = '';

  try {
    const requestedPerPage = Number(route.query.per_page)
    const params: Record<string, any> = {
      per_page: Number.isInteger(requestedPerPage) && requestedPerPage > 0 ? requestedPerPage : 30,
      page: currentPage.value
    };
    if (sortMode.value) {
      const endpointMap: Record<string, string> = {
        top: '/api/products/top',
        trending: '/api/products/trending',
        featured: '/api/products/featured'
      };

      const response = await productsApi.fetchProductsFromEndpoint(endpointMap[sortMode.value], params) as ProductsApiResponse | undefined;
      if (!response || response.status !== 'success') {
        error.value = response?.message || 'Unable to load products at this time.';
      }
      return;
    }

    if (search.value) {
      params.search = search.value;
    }

    const hasBrowseContext = Boolean(
      route.query.subcategory ||
      route.query.category ||
      route.query.category_id ||
      route.query.location ||
      route.query.location_id ||
      route.query['location_id[]']
    );
    if (!search.value && !hasBrowseContext) {
      products.value = [];
      pagination.value = null;
      return;
    }

    if (ensureData && (
      route.query.category ||
      route.query.category_id ||
      route.query.location ||
      route.query.location_id ||
      route.query['location_id[]'] ||
      route.query.subcategory
    )) {
      await ensureDataLoaded();
    }

    if (route.query.subcategory) {
      const categoryIdFromQuery = route.query.category_id;
      if (categoryIdFromQuery) {
        params.category_id = categoryIdFromQuery;
      } else if (route.query.category) {
        const category = filtersStore.categories.find(item => item.slug === String(route.query.category));
        if (category) params.category_id = category.id;
      }

      const subcategorySlug = String(route.query.subcategory);
      const subcategory = filtersStore.subcategories.find(s => s.slug === subcategorySlug);
      if (subcategory) {
        params.subcategory_id = subcategory.id;
      } else {
        // Could not resolve subcategory slug to an ID from the store.
        // Continue without subcategory_id so the API can still return available filters.
        console.warn('Subcategory slug not found in store:', subcategorySlug);
      }
    }

    if (route.query.category_id) {
      params.category_id = route.query.category_id;
    } else if (route.query.category) {
      const categorySlug = String(route.query.category);
      const category = filtersStore.categories.find(item => item.slug === categorySlug);
      if (category) params.category_id = category.id;
    }

    let locationEndpointId = ''
    const locationIds = getRouteLocationIds()
    if (locationIds.length === 1 && /^\d+$/.test(locationIds[0])) {
      locationEndpointId = locationIds[0]
    } else if (locationIds.length === 1) {
      const location = filtersStore.locations.find(item =>
        item.slug === locationIds[0] || String(item.id) === locationIds[0]
      )
      if (location) locationEndpointId = String(location.id)
      else params.location_id = locationIds[0]
    } else if (locationIds.length > 1) {
      params['location_id[]'] = locationIds
    } else if (route.query.location) {
      const locationSlug = String(route.query.location);
      const location = filtersStore.locations.find(l => l.slug === locationSlug);
      if (location) {
        locationEndpointId = String(location.id)
      } else {
        throw new Error(`Unable to resolve room "${locationSlug}". Please select it again.`)
      }
    }

    if (locationEndpointId) {
      delete params.location_id
      delete params['location_id[]']
    }

    if (route.query.min_price) {
      params.min_price = route.query.min_price;
    }
    if (route.query.max_price) {
      params.max_price = route.query.max_price;
    }

    const attributes = parseAttributesFromQuery(route.query);
    Object.entries(attributes).forEach(([key, value]) => {
      params[key] = value;
    });

    if (isRoomOverview.value && locationEndpointId) {
      await loadRoomSections(locationEndpointId)
      return
    }

    roomSections.value = []
    const endpoint = locationEndpointId
      ? `/api/locations/${locationEndpointId}/products`
      : '/api/products'
    if (isRoomOverview.value) {
      delete params.per_page
      delete params.page
    }
    const response = await productsApi.fetchProductsFromEndpoint(endpoint, params) as ProductsApiResponse | undefined;
    if (!response || response.status !== 'success') {
      error.value = response?.message || 'Unable to load products at this time.';
    }
  } catch (e: unknown) {
    console.error('Error loading products:', e);
    const err = e as { data?: { message?: string }; message?: string };
    if (err?.data?.message) {
      error.value = err.data.message;
    } else if (err?.message) {
      error.value = err.message;
    } else {
      error.value = 'Network error. Please check your connection and try again.';
    }
    products.value = [];
    pagination.value = null;
  } finally {
    isLoading.value = false;
  }
};

// Initialize data and check page accessibility on mount
onMounted(async () => {
  if (
    route.query.subcategory &&
    !route.query.category &&
    !route.query.category_id
  ) {
    router.push({ path: '/marketplace/categories' });
    return;
  }

  const hasSubcategory = route.query.subcategory && (route.query.category || route.query.category_id);
  const hasSearchQuery = route.query.query;
  const hasSortMode = sortMode.value;
  const hasBrowseContext = route.query.category || route.query.category_id ||
    route.query.location || route.query.location_id || route.query['location_id[]'];

  if (!hasSubcategory && !hasSearchQuery && !hasSortMode && !hasBrowseContext) {
    router.push({ path: '/marketplace' });
    return;
  }

  await loadProducts(true);
  isBootstrapping.value = false;
});

// Function to ensure all required data is loaded for subcategory mode
const ensureDataLoaded = async () => {
  const categorySlug = typeof route.query.category === 'string' ? route.query.category : '';
  const locationSlug = typeof route.query.location === 'string' ? route.query.location : '';
  const subcategorySlug = typeof route.query.subcategory === 'string' ? route.query.subcategory : '';

  if ((categorySlug || route.query.category_id || subcategorySlug) && filtersStore.categories.length === 0) {
    await filtersStore.fetchCategories();
  }
  if ((locationSlug || route.query.location_id || route.query['location_id[]']) && filtersStore.locations.length === 0) {
    await filtersStore.fetchLocations();
  }

  if (!subcategorySlug) return

  const category = filtersStore.categories.find(c =>
    c.slug === categorySlug || String(c.id) === String(route.query.category_id || '')
  )
  const categoryId = category?.id || Number(route.query.category_id)

  if (categoryId) {
    await filtersStore.fetchSubcategories(categoryId);

    const foundSubcategory = filtersStore.subcategories.find(s => s.slug === subcategorySlug);
    if (foundSubcategory && typeof productFilters.fetchSubcategoryDetails === 'function') {
      await productFilters.fetchSubcategoryDetails(foundSubcategory.id);
    }
  }
};

// Refetch products when URL parameters or attribute filters change
watch(
  () => route.query,
  async () => {
    if (isBootstrapping.value) return;
    await loadProducts(true);
  },
  { deep: true }
);

const headingName = computed(() => {
  if (search.value) {
    return `Search results for ${route.query.query}`;
  }

  if (sortMode.value === 'top') return 'Top Products';
  if (sortMode.value === 'trending') return 'Trending Products';
  if (sortMode.value === 'featured') return 'Featured Products';

  // Get subcategory name from URL and store
  const subcategorySlug = route.query.subcategory;
  if (subcategorySlug) {
    const subcategory = filtersStore.subcategories.find(s => s.slug === subcategorySlug);
    if (subcategory) {
      return subcategory.name;
    }
  }

  const categorySlug = typeof route.query.category === 'string' ? route.query.category : ''
  const category = filtersStore.categories.find(item =>
    item.slug === categorySlug || String(item.id) === String(route.query.category_id || '')
  )
  if (category) return category.name

  const locationSlug = typeof route.query.location === 'string' ? route.query.location : ''
  const locationId = route.query['location_id[]'] || route.query.location_id
  const firstLocationId = Array.isArray(locationId) ? locationId[0] : locationId
  const location = filtersStore.locations.find(item =>
    item.slug === locationSlug || String(item.id) === String(firstLocationId || '')
  )
  if (location) return `Products for ${location.name}`

  return 'Products';
});

// Use the new marketplace breadcrumbs composable
const { productsBreadcrumbs, searchBreadcrumbs } = useMarketplaceBreadcrumbs()

const breadcrumbItems = computed(() => {
  // Use search breadcrumbs if this is a search page
  if (route.query.query) {
    return searchBreadcrumbs.value
  }
  // Otherwise use products breadcrumbs
  return productsBreadcrumbs.value
})
// Pagination functions
const pageNumbers = computed(() => {
  if (!pagination.value || typeof pagination.value.current_page !== 'number') {
    return [];
  }

  const current = pagination.value.current_page;
  const last = pagination.value.last_page || 1;
  const start = Math.max(1, current - 2);
  const end = Math.min(last, current + 2);
  const pages = [];
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  return pages;
});

const prev = async () => {
  if (!pagination.value || pagination.value.current_page <= 1) return;
  await onPageChanged(pagination.value.current_page - 1);
};

const next = async () => {
  if (!pagination.value || pagination.value.current_page >= pagination.value.last_page) return;
  await onPageChanged(pagination.value.current_page + 1);
};
</script>

<style scoped>
.filter-sidebar-scroll {
  scrollbar-color: rgb(var(--color-border-strong)) transparent;
  scrollbar-width: thin;
}

.filter-sidebar-scroll::-webkit-scrollbar {
  width: 4px;
  background: transparent;
}

.filter-sidebar-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.filter-sidebar-scroll::-webkit-scrollbar-thumb {
  border-radius: 9999px;
  background: rgb(var(--color-border-strong));
}

.filter-sidebar-scroll::-webkit-scrollbar-thumb:hover {
  background: rgb(var(--color-brand));
}
</style>