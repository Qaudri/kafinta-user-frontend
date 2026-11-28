<template>
    <li v-if="skeleton" class="list-none overflow-hidden rounded-ui border border-ui-border bg-surface">
        <UiSkeleton class="aspect-[4/3] w-full" height="" />
        <div class="space-y-2 p-4">
            <UiSkeleton height="1.5rem" class="mb-1" />
            <UiSkeleton height="1.25rem" class="max-w-36" />
            <div class="mt-3 flex items-center justify-between">
                <ProductsRating :loading="true" />
            </div>
        </div>
    </li>
    <li v-else class="group list-none overflow-hidden rounded-ui border border-ui-border bg-surface transition duration-ui hover:border-brand hover:shadow-ui-subtle">
        <NuxtLink :to="`/marketplace/products/${slug}`" class="block rounded-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <template v-if="image">
                <img :src="image" :alt="name" class="aspect-[4/3] w-full object-cover transition-transform duration-ui group-hover:scale-[1.02]" />
            </template>
            <div v-else class="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-surface-muted text-center">
                <UiIcon name="image" size="xl" class="text-content-muted" />
                <span class="text-sm text-content-muted">No image available</span>
            </div>
            <div class="p-4">
                <p class="line-clamp-2 min-h-10 text-sm text-content transition-colors duration-ui group-hover:text-brand">{{ name }}</p>
                <div v-if="discountPrice" class="mt-2 w-fit rounded-ui-sm bg-status-danger-solid px-2 py-0.5 text-xs font-medium uppercase text-white">Sale</div>
                <p class="mt-1 font-semibold text-lg text-content">
                    ₦{{ formatPrice(price) }}
                    <span v-if="discountPrice" class="line-through text-sm text-content-muted font-normal">
                        ₦{{ formatPrice(discountPrice) }}
                    </span>
                </p>
                <div
                    v-if="primaryLocation"
                    class="mt-1.5 flex items-center gap-1 text-xs text-content-muted"
                    :title="allLocationNames"
                >
                    <UiIcon name="map-pin" size="xs" class="shrink-0 text-content-muted" />
                    <span class="truncate">{{ primaryLocation }}</span>
                    <span v-if="extraLocationsCount > 0" class="shrink-0 rounded-ui-sm bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-content-muted">
                        +{{ extraLocationsCount }}
                    </span>
                </div>
                <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ui-border pt-3">
                    <ProductsRating :rating="rating" />
                    <div v-if="reviewCount !== undefined || salesCount" class="flex gap-2 text-xs text-content-muted">
                        <span>{{ reviewCount || 0 }} review{{ (reviewCount || 0) !== 1 ? 's' : '' }}</span>
                        <span v-if="salesCount">•</span>
                        <span v-if="salesCount">{{ salesCount }} sold</span>
                    </div>
                </div>
            </div>
        </NuxtLink>
    </li>
</template>
<script setup>
import { computed } from 'vue';

const props = defineProps({
    slug: {
        type: String,
        default: 'product-slug'
    },
    name: {
        type: String,
        default: 'Lorem ipsum dolor, sit amet consectetur adipisicing elit. Perferendis iusto modi deserunt quis labore dignissimos provident facere, consectetur eveniet magnam vero quam nihil quibusdam sed nobis, in, necessitatibus nam fugit.'
    },
    price: Number,
    discountPrice: Number,
    image: String,
    skeleton: Boolean,
    rating: Number,
    reviewCount: Number,
    salesCount: Number,
    locations: {
        type: Array,
        default: () => []
    }
});

const normalizedLocations = computed(() => {
    if (!Array.isArray(props.locations)) return [];
    return props.locations
        .map((loc) => (typeof loc === 'string' ? loc : loc?.name))
        .filter(Boolean);
});

const primaryLocation = computed(() => normalizedLocations.value[0] || '');
const extraLocationsCount = computed(() => Math.max(0, normalizedLocations.value.length - 1));
const allLocationNames = computed(() => normalizedLocations.value.join(', '));

function formatPrice(price) {
    return new Intl.NumberFormat('en-NG').format(price);
}
</script>
<style scoped>
/* If Tailwind's line-clamp-2 is not available, use this fallback: */
.line-clamp-2 {
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
}
</style>