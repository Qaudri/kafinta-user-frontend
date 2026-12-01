<template>
  <LayoutsMarketplace>
    <Container :addTopBottomPadding="false" class="py-8 sm:py-10">
      <div v-if="isLoading || product" class="relative mb-10 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
        <div class="min-w-0">
          <ProductsPageCarousel :product="product" :isLoading="isLoading" class="relative lg:sticky lg:top-24" />
        </div>
        <div class="min-w-0">
          <ProductsPageDetails :product="product" :isLoading="isLoading" />
        </div>
      </div>

      <div v-if="isLoading || product" class="w-full">
        <nav aria-label="Product information sections" class="mb-5 flex gap-2 overflow-x-auto border-b border-ui-border">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            :aria-pressed="activeTab === tab.key"
            @click="handleTabClick(tab.key)"
            :class="[
              'whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors duration-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
              activeTab === tab.key ? 'border-brand text-brand' : 'border-transparent text-content-muted hover:text-content'
            ]"
          >
            {{ tab.label }}
          </button>
          <button
            type="button"
            @click="scrollToSection('reviews')"
            class="whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm font-medium text-content-muted transition-colors duration-ui hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Reviews
          </button>
        </nav>

        <div class="mb-10">
          <div role="region" aria-label="Product description" v-show="activeTab === 'description'">
            <ProductsPageDescription :product="product" :isLoading="isLoading" />
          </div>
          <div role="region" aria-label="Product specifications" v-show="activeTab === 'specs'">
            <ProductsPageSpecifications :product="product" :attributes="attributes" :isLoading="isLoading" />
          </div>
        </div>
      </div>

      <section v-if="isLoading || product" ref="reviewsRef" id="reviews" class="scroll-mt-24 py-4">
        <ProductsPageReview :product="product" :reviews="reviews" :isLoading="isLoading" />
        <ProductsPageReviewForm
          v-if="product?.id && authStore.isAuthenticated && !isLoading"
          :product-id="product.id"
          @submitted="onReviewSubmitted"
        />
      </section>

      <div v-if="error" class="py-10">
        <UiResponse
          status="error"
          title="Unable to load product"
          :description="error"
          action-label="Browse products"
          @action="router.push({ name: 'marketplace-products' })"
        />
      </div>
      <div v-else-if="!isLoading && !product" class="py-10">
        <UiResponse
          status="warning"
          title="Product not found"
          description="This product may have been removed or the link may be invalid."
          action-label="Browse products"
          @action="router.push({ name: 'marketplace-products' })"
        />
      </div>
    </Container>
  </LayoutsMarketplace>
</template>
<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProductsApi } from '~/composables/useProductsApi';
import { useAuthStore } from '~/stores/auth';

const tabs = [
  { key: 'description', label: 'Description' },
  { key: 'specs', label: 'Specifications' },
];
const activeTab = ref('description');
const reviewsRef = ref(null);

const product = ref(null);
const attributes = ref([]);
const reviews = ref([]);
const isLoading = ref(true);
const error = ref('');

const route = useRoute();
const router = useRouter();
const { getProductBySlug } = useProductsApi();
const authStore = useAuthStore();

async function loadReviews(productId) {
  try {
    const reviewRes = await useCustomFetch(`/api/products/${productId}/reviews`, { method: 'GET' });
    const payload = reviewRes?.reviews ? reviewRes : (reviewRes?.data ?? {});
    reviews.value = Array.isArray(payload.reviews) ? payload.reviews : [];
  } catch (e) {
    reviews.value = [];
  }
}

async function onReviewSubmitted() {
  if (!product.value?.id) return;
  await loadReviews(product.value.id);
  try {
    const res = await getProductBySlug(route.params.product);
    if (res && res.status === 'success' && res.data) {
      product.value = res.data;
    }
  } catch {
    // Keep existing product payload if summary refresh fails
  }
}

function handleTabClick(key) {
  activeTab.value = key;
}
function scrollToSection(section) {
  nextTick(() => {
    const el = section === 'reviews' ? reviewsRef.value : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

async function fetchProductAndAttributes(slug) {
  isLoading.value = true;
  error.value = '';
  product.value = null;
  attributes.value = [];
  reviews.value = [];
  try {
    const res = await getProductBySlug(slug);
    if (res && res.status === 'success' && res.data) {
      product.value = res.data;
      // Fetch attributes
      try {
        const attrRes = await useCustomFetch(`/api/products/${product.value.id}/attributes`, { method: 'GET' });
        if (attrRes && attrRes.status === 'success') {
          attributes.value = Array.isArray(attrRes.data) ? attrRes.data : (attrRes.data?.attributes || []);
        }
      } catch (e) {
        attributes.value = [];
      }

      // Reviews come from their own endpoint; the detail payload only carries a
      // summary, not the review list.
      await loadReviews(product.value.id);
    } else {
      error.value = res?.message || 'Product not found.';
    }
  } catch (e) {
    error.value = e?.data?.message || 'Product not found.';
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  fetchProductAndAttributes(route.params.product);
});

watch(() => route.params.product, (newSlug) => {
  if (newSlug) fetchProductAndAttributes(newSlug);
});
</script>