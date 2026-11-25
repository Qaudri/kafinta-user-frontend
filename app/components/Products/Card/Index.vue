<template>
    <li v-if="skeleton" class="overflow-hidden rounded-ui border border-ui-border cursor-pointer list-none bg-surface">
        <UiSkeleton class="aspect-[4/3] w-full" height="" />
        <div class="p-4">
            <UiSkeleton height="1.5rem" class="mb-1" />
            <UiSkeleton height="1.5rem" class="mb-1" />
            <UiSkeleton height="2rem" class="mt-2 max-w-36"/>
            <div class="flex items-center justify-between mt-3">
                <ProductsRating :loading="true" />
            </div>
        </div>
    </li>
    <li v-else class="overflow-hidden rounded-ui border border-ui-border cursor-pointer list-none bg-surface">
        <NuxtLink :to="`/marketplace/products/${slug}`" class="group block">
                    <template v-if="image">
                <img :src="image" :alt="name" class="w-full aspect-[4/3] object-cover" />
            </template>
            <div v-else class="w-full aspect-[4/3] bg-surface-muted flex flex-col items-center justify-center gap-2 text-center">
                <UiIcon name="camera" size="xl" class="text-content-muted" />
                <span class="text-sm text-content-muted">No image available</span>
            </div>
            <div class="p-4">
                <p class="line-clamp-2 text-sm text-content group-hover:text-brand transition-colors duration-ui">{{ name }}</p>
                <div v-if="discountPrice" class="uppercase bg-status-danger py-0.5 px-1 rounded-ui text-xs text-white w-fit mt-2">Sale</div>
                <p class="font-medium text-lg text-content">
                    ₦{{ formatPrice(price) }}
                    <span v-if="discountPrice" class="line-through text-sm text-content-muted font-normal">
                        ₦{{ formatPrice(discountPrice) }}
                    </span>
                </p>
                <div class="flex items-center justify-between mt-3">
                    <ProductsRating :rating="rating" />
                    <div v-if="reviewCount !== undefined || salesCount" class="text-xs text-content-muted flex gap-2">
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
import { useRouter, useRoute } from 'vue-router';
import { useProductFilters } from '@/composables/useProductFilters';

const router = useRouter();
const route = useRoute();
const productFilters = useProductFilters();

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
    salesCount: Number
});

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