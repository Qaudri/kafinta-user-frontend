<template>
  <LayoutsMarketplace>
    <Container :addTopBottomPadding="false" class="relative py-8 sm:py-10">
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
          <UiButton v-if="!sortMode" variant="outline" class="w-full whitespace-nowrap sm:w-auto" @click="productFilters.changeSubcategory">
            Change subcategory
          </UiButton>
          <UiButton v-if="hasFilterSidebar" variant="outline" class="w-full lg:hidden sm:w-auto" @click="openDialog = true">
            <span class="inline-flex items-center gap-2">
              <UiIcon name="filter" size="sm" />
              Filters
            </span>
          </UiButton>
        </div>
      </header>

      <div class="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside v-if="hasFilterSidebar" class="hidden w-64 shrink-0 lg:block 2xl:w-72">
          <div class="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-ui border border-ui-border bg-surface p-4">
            <Filter @filter-changed="onFilterChanged" />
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
                We couldn't find any products in this category. Try adjusting your filters or browse other categories.
              </template>
            </p>
            <div class="mt-6 flex flex-wrap justify-center gap-3">
              <UiButton variant="outline" @click="clearFilters">
                {{ search ? 'Clear search' : 'Clear filters' }}
              </UiButton>
              <UiButton variant="primary" :to="{ path: '/marketplace/subcategories', query: { ...route.query } }">
                Browse categories
              </UiButton>
            </div>
          </div>

          <template v-else>
            <p class="mb-4 text-sm text-content-muted" aria-live="polite">
              Showing {{ products.length }} product{{ products.length !== 1 ? 's' : '' }}
            </p>
            <ul class="grid w-full gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
                :skeleton="false"
              />
            </ul>
          </template>

          <nav v-if="hasProducts && !isLoading && !error" aria-label="Product pages" class="mt-10 flex justify-center">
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
        v-if="hasFilterSidebar"
        okText="Apply"
        :scrollable="true"
        :footerButtons="true"
        :openDialog="openDialog"
        @close-drawer="openDialog = false"
        @ok="openDialog = false"
      >
        <template #title>Filters</template>
        <div class="h-full">
          <Filter @filter-changed="onFilterChanged" />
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

import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { LocationQuery } from "vue-router";
import { useProductFilters } from "@/composables/useProductFilters";
import { useFiltersStore } from '~/stores/filters';
import { useMarketplaceBreadcrumbs } from '@/composables/useMarketplaceBreadcrumbs';
import { useProductsApi } from '~/composables/useProductsApi';

interface ProductFilterInput {
  query?: string;
  location_id?: string | number;
  min_price?: string | number;
  max_price?: string | number;
  attributes?: Record<string, string>;
}

interface ProductsApiResponse {
  status?: string;
  message?: string;
  data?: unknown;
}

const route = useRoute();
const router = useRouter();
const filtersStore = useFiltersStore();
const productFilters = useProductFilters();
const productsApi = useProductsApi();
const { products, pagination, filters: apiFilters, isLoading, error, fetchProducts: fetchProductsApi } = productsApi;
const openDialog = ref(false);
const selectedAttributes = ref({});
const isBootstrapping = ref(true);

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
const selectedCategoryOption = computed(() => route.query.category || '');
const selectedLocationOption = computed(() => route.query.location || '');
const currentPage = computed(() => Number(route.query.page || 1));
const hasProducts = computed(() => products.value && products.value.length > 0);
const hasFilterSidebar = computed(() => {
  const availableAttributes = apiFilters.value?.available_attributes;
  const subcategoryAttributes = filtersStore.selectedSubcategory?.attributes;
  const hasAttributes = Array.isArray(availableAttributes) ? availableAttributes.length > 0 : false;
  const hasSubcategoryAttributes = Array.isArray(subcategoryAttributes) ? subcategoryAttributes.length > 0 : false;
  return !sortMode.value && (hasAttributes || hasSubcategoryAttributes);
});

function parseAttributesFromQuery(query: LocationQuery) {
  const selected: Record<string, string> = {};
  Object.entries(query).forEach(([key, value]) => {
    if (typeof key === 'string' && key.startsWith('attributes[') && typeof value === 'string') {
      const attributeName = key.replace(/^attributes\[(.*)\]$/, '$1');
      selected[attributeName] = value;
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
  if (route.query.subcategory) query.subcategory = route.query.subcategory;

  // Search
  if (filters.query) query.query = filters.query;
  else delete query.query;

  // Location filter
  if (filters.location_id) query.location_id = filters.location_id;
  else delete query.location_id;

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
    Object.entries(filters.attributes).forEach(([attributeName, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query[`attributes[${attributeName}]`] = String(value);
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

  if (value) {
    query.category = value;
  } else {
    delete query.category;
  }

  await router.push({ query });
}

async function onLocationSelectChanged(value: string) {
  const query: Record<string, any> = { ...route.query, page: 1 };
  delete query.subcategory;
  delete query.sort;

  if (value) {
    query.location = value;
  } else {
    delete query.location;
  }

  await router.push({ query });
}

async function onSortChanged(value: string) {
  const query: Record<string, any> = { ...route.query, page: 1 };

  delete query.query;
  delete query.category;
  delete query.subcategory;
  delete query.location;
  delete query.location_id;

  Object.keys(query).forEach((key) => {
    if (key.startsWith('attributes[')) {
      delete query[key];
    }
  });

  if (value === 'default') {
    delete query.sort;
    await router.push({ query });
    return;
  }

  query.sort = value;
  await router.push({ query });
}

function getInitialFilters() {
  return {
    query: search.value,
    location_id: route.query.location_id || '',
    min_price: route.query.min_price || '',
    max_price: route.query.max_price || '',
    attributes: parseAttributesFromQuery(route.query)
  };
}

function clearFilters() {
  const query = {
    ...(route.query.category ? { category: route.query.category } : {}),
    ...(route.query.subcategory ? { subcategory: route.query.subcategory } : {})
  };
  return router.push({ query });
}

async function retryFetch() {
  await loadProducts(true);
}

const loadProducts = async (ensureData = true) => {
  isLoading.value = true;
  error.value = '';

  try {
    const params: Record<string, any> = {
      per_page: 30,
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

    if (!search.value && !route.query.subcategory) {
      products.value = [];
      pagination.value = null;
      return;
    }

    if (ensureData && route.query.subcategory) {
      await ensureDataLoaded();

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

    if (route.query.location_id) {
      params.location_id = route.query.location_id;
    } else if (route.query.location) {
      const locationSlug = String(route.query.location);
      const location = filtersStore.locations.find(l => l.slug === locationSlug);
      if (location) {
        params.location_id = location.id;
      }
    }

    if (route.query.min_price) {
      params.min_price = route.query.min_price;
    }
    if (route.query.max_price) {
      params.max_price = route.query.max_price;
    }

    const attributes = parseAttributesFromQuery(route.query);
    Object.entries(attributes).forEach(([name, value]) => {
      params[`attributes[${name}]`] = value;
    });

    const response = await fetchProductsApi(params) as ProductsApiResponse | undefined;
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
  const hasSubcategory = route.query.subcategory;
  const hasSearchQuery = route.query.query;
  const hasSortMode = sortMode.value;

  if (!hasSubcategory && !hasSearchQuery && !hasSortMode) {
    // No valid parameters, redirect to subcategories page
    const categorySlug = route.query.category;
    const locationSlug = route.query.location;

    if (categorySlug && locationSlug) {
      router.push({
        path: '/marketplace/subcategories',
        query: { category: categorySlug, location: locationSlug }
      });
    } else {
      router.push({ path: '/marketplace' });
    }
    return;
  }

  await loadProducts(true);
  isBootstrapping.value = false;
});

// Function to ensure all required data is loaded for subcategory mode
const ensureDataLoaded = async () => {
  const categorySlug = route.query.category;
  const locationSlug = route.query.location;
  const subcategorySlug = route.query.subcategory;

  if (!categorySlug || !locationSlug || !subcategorySlug) {
    return;
  }

  try {
    // Ensure categories and locations are loaded
    if (filtersStore.categories.length === 0) {
      await filtersStore.fetchCategories();
    }
    if (filtersStore.locations.length === 0) {
      await filtersStore.fetchLocations();
    }

    // Find category and location objects
    const category = filtersStore.categories.find(c => c.slug === categorySlug);
    const location = filtersStore.locations.find(l => l.slug === locationSlug);

    if (category && location) {
      // Check if subcategories are loaded for this category/location combination
      const subcategory = filtersStore.subcategories.find(s => s.slug === subcategorySlug);

      if (!subcategory) {
        // Subcategories not loaded or subcategory not found, fetch them
        await filtersStore.fetchSubcategories(category.id, location.id);
      }

      // Load subcategory details for the filter sidebar without re-syncing the route.
      const foundSubcategory = filtersStore.subcategories.find(s => s.slug === subcategorySlug);
      if (foundSubcategory && typeof productFilters.fetchSubcategoryDetails === 'function') {
        await productFilters.fetchSubcategoryDetails(foundSubcategory.id);
      }
    }
  } catch (error) {
    console.error('Error loading required data:', error);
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

// No need to handle subcategory_id, category_id, or location_id in query params anymore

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