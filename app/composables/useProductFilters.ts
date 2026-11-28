// composables/useProductFilters.ts
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFiltersStore } from '../stores/filters'
import { storeToRefs } from 'pinia'

export function useProductFilters() {
  const route = useRoute()
  const router = useRouter()
  const filtersStore = useFiltersStore()
  const { selectedSubcategory } = storeToRefs(filtersStore)

  // Centralized navigation logic
  const navigateBasedOnSelections = async (categorySlug?: string, locationSlug?: string, subcategorySlug?: string) => {
    // Build query object with existing params
    const query = { ...route.query }

    // Update query with new selections
    if (categorySlug) {
      query.category = categorySlug
      const category = filtersStore.categories.find(c => c.slug === categorySlug)
      if (category) query.category_id = String(category.id)
    }
    if (locationSlug) {
      query.location = locationSlug
      const location = filtersStore.locations.find(l => l.slug === locationSlug)
      if (location) query.location_id = String(location.id)
    }
    if (subcategorySlug) query.subcategory = subcategorySlug

    // Get current selections (from query or parameters)
    const currentCategory = categorySlug || route.query.category || route.query.category_id
    const currentLocation = locationSlug || route.query.location
    const currentSubcategory = subcategorySlug || route.query.subcategory

    // Categories lead to subcategories; location-only browsing can go straight to products.
    let targetPath = '/marketplace'

    if (currentCategory && currentSubcategory) {
      targetPath = '/marketplace/products'
    } else if (currentCategory) {
      targetPath = '/marketplace/subcategories'
    } else if (currentLocation) {
      targetPath = '/marketplace/products'
    } else if (!currentCategory && !currentLocation) {
      // No selections, determine based on current page or default to categories
      targetPath = route.path.includes('/locations') ? '/marketplace/locations' : '/marketplace/categories'
    }

    // Navigate to target path
    await router.push({ path: targetPath, query })
  }

  // Function to check current selections and redirect if needed (for page initialization)
  const checkAndRedirect = async () => {
    if (
      route.path.includes('/locations') &&
      (route.query.category || route.query.category_id) &&
      !route.query.location &&
      !route.query.location_id &&
      !route.query['location_id[]']
    ) {
      return
    }
    if (
      route.path.includes('/categories') &&
      (route.query.location || route.query.location_id || route.query['location_id[]']) &&
      !route.query.category &&
      !route.query.category_id
    ) {
      return
    }
    if (
      route.path.includes('/subcategories') &&
      (route.query.category || route.query.category_id)
    ) {
      return
    }

    await navigateBasedOnSelections()
  }

  // Functions to handle "change" actions (clear selection and navigate to appropriate page)
  const changeCategory = async () => {
    // Clear category from query and navigate to categories page
    const query = { ...route.query }
    delete query.category
    delete query.category_id
    delete query.subcategory // Also clear subcategory since it depends on category
    Object.keys(query).forEach((key) => {
      if (key.startsWith('attributes[')) delete query[key]
    })

    await router.push({
      path: '/marketplace/categories',
      query
    })
  }

  const changeLocation = async () => {
    // Clear location from query and navigate to locations page
    const query = { ...route.query }
    delete query.location
    delete query.location_id
    delete query['location_id[]']

    await router.push({
      path: '/marketplace/locations',
      query
    })
  }

  const changeSubcategory = async () => {
    // Clear subcategory from query and navigate to subcategories page
    const query = { ...route.query }
    delete query.subcategory
    Object.keys(query).forEach((key) => {
      if (key.startsWith('attributes[')) delete query[key]
    })

    await router.push({
      path: '/marketplace/subcategories',
      query
    })
  }

  // Selected objects (for display purposes)
  const selectedCategory = ref<any>(null); // { id, name, slug }
  // selectedSubcategory comes from storeToRefs(filtersStore)
  const selectedLocation = ref<any>(null); // { id, name, slug }
  const selectedSubcategoryId = ref<number | null>(null);
  const selectedCategoryId = ref<number | null>(null);
  const selectedLocationId = ref<number | null>(null);

  // Helper computed properties for API calls
  const categoryId = computed(() => selectedCategory.value?.id);
  const subcategoryId = computed(() => selectedSubcategory.value?.id);
  const locationId = computed(() => selectedLocation.value?.id);

  // Helper computed properties for slugs (for URLs)
  const categorySlug = computed(() => selectedCategory.value?.slug);
  const subcategorySlug = computed(() => selectedSubcategory.value?.slug);
  const locationSlug = computed(() => selectedLocation.value?.slug);

  // Subcategories are independent of location selection.
  const canFetchSubcategories = computed(() =>
    !!categorySlug.value
  )

  // Get the subcategories directly as a computed property
  const subcategories = computed(() => filtersStore.subcategories)

  // Get the selected subcategory details
  const selectedSubcategoryDetails = computed(() => selectedSubcategory.value)

  // Get loading state directly as a computed property
  const isLoading = computed(() => filtersStore.isLoading)

  // Update URL when selections change (use slugs)
  function updateQueryParams(catSlug: string | null, locSlug: string | null, subSlug: string | null = null) {
    // Start with the current query
    const newQuery = { ...route.query };
    // Update or remove category
    if (catSlug) {
      newQuery.category = catSlug;
      const category = filtersStore.categories.find(c => c.slug === catSlug)
      if (category) newQuery.category_id = String(category.id)
    } else {
      delete newQuery.category;
      delete newQuery.category_id;
    }
    // Update or remove location
    if (locSlug) {
      newQuery.location = locSlug;
      const location = filtersStore.locations.find(l => l.slug === locSlug)
      if (location) newQuery.location_id = String(location.id)
    } else {
      delete newQuery.location;
      delete newQuery.location_id;
      delete newQuery['location_id[]'];
    }
    // Update or remove subcategory
    if (subSlug) newQuery.subcategory = subSlug;
    else delete newQuery.subcategory;
    // Only update if different from current query
    if (JSON.stringify(newQuery) !== JSON.stringify(route.query)) {
      router.replace({ query: newQuery });
    }
  }

  // Watch for changes in selected objects and update the URL
  watch([
    () => selectedCategory.value?.slug,
    () => selectedLocation.value?.slug,
    () => selectedSubcategory.value?.slug
  ], ([catSlug, locSlug, subSlug]) => {
    updateQueryParams(catSlug, locSlug, subSlug)
  })

  // Watch for URL changes from outside (use slugs)
  watch(() => route.query, (newQuery) => {
    const catSlug = typeof newQuery.category === 'string' ? newQuery.category : undefined
    const locSlug = typeof newQuery.location === 'string' ? newQuery.location : undefined
    const subSlug = typeof newQuery.subcategory === 'string' ? newQuery.subcategory : undefined

    // Look up objects by slug from the store
    const categoryId = newQuery.category_id
    const catObj = filtersStore.categories.find(c => c.slug === catSlug) ||
      filtersStore.categories.find(c => String(c.id) === String(categoryId || ''))
    if (catObj?.id !== selectedCategory.value?.id) {
      selectedCategory.value = catObj || null
      selectedCategoryId.value = catObj?.id || null
    }

    const rawLocationId = newQuery['location_id[]'] || newQuery.location_id
    const locationId = Array.isArray(rawLocationId) ? rawLocationId[0] : rawLocationId
    const locObj = filtersStore.locations.find(l => l.slug === locSlug) ||
      filtersStore.locations.find(l => String(l.id) === String(locationId || ''))
    if (locObj?.id !== selectedLocation.value?.id) {
      selectedLocation.value = locObj || null
      selectedLocationId.value = locObj?.id || null
    }
    if (subSlug !== selectedSubcategory.value?.slug) {
      const subObj = filtersStore.subcategories.find(s => s.slug === subSlug)
      selectedSubcategory.value = subObj || null
      selectedSubcategoryId.value = subObj?.id || null
      // If we have a subcategory slug, fetch its details
      if (subObj) {
        fetchSubcategoryDetails(subObj.id)
      } else {
        selectedSubcategory.value = null;
        selectedSubcategoryId.value = null;
      }
    }
  }, { deep: true })

  // Initialize on mount (use slugs from query)
  onMounted(async () => {
    // Ensure categories and locations are loaded
    if (filtersStore.categories.length === 0) {
      await filtersStore.fetchCategories()
    }
    if (filtersStore.locations.length === 0) {
      await filtersStore.fetchLocations()
    }
  })

  // Centralized selection functions with navigation
  const selectCategoryAndNavigate = async (categoryOrSlugOrId: any) => {
    let category = null;
    if (typeof categoryOrSlugOrId === 'object') {
      category = categoryOrSlugOrId;
    } else if (typeof categoryOrSlugOrId === 'string') {
      category = filtersStore.categories.find(c => c.slug === categoryOrSlugOrId) ||
                 filtersStore.categories.find(c => c.id === Number(categoryOrSlugOrId));
    } else if (typeof categoryOrSlugOrId === 'number') {
      category = filtersStore.categories.find(c => c.id === categoryOrSlugOrId);
    }

    if (category) {
      const query = { ...route.query, category: category.slug, category_id: String(category.id) }
      if (route.query.category !== category.slug) {
        delete query.subcategory
        Object.keys(query).forEach((key) => {
          if (key.startsWith('attributes[')) delete query[key]
        })
      }
      await router.push({ path: '/marketplace/subcategories', query })

      // Update state after navigation
      if (selectedCategory.value?.id !== category.id) {
        selectedCategory.value = category;
        selectedCategoryId.value = category.id;
        selectedSubcategory.value = null;
        selectedSubcategoryId.value = null;
      }
    }
  }

  const selectLocationAndNavigate = async (locationOrSlugOrId: any) => {
    let location = null;
    if (typeof locationOrSlugOrId === 'object') {
      location = locationOrSlugOrId;
    } else if (typeof locationOrSlugOrId === 'string') {
      location = filtersStore.locations.find(l => l.slug === locationOrSlugOrId) ||
                 filtersStore.locations.find(l => l.id === Number(locationOrSlugOrId));
    } else if (typeof locationOrSlugOrId === 'number') {
      location = filtersStore.locations.find(l => l.id === locationOrSlugOrId);
    }

    if (location) {
      // Navigate first to avoid URL conflicts
      const query = {
        ...route.query,
        location: location.slug,
        location_id: String(location.id)
      }
      delete query['location_id[]']
      await router.push({ path: '/marketplace/products', query })

      // Update state after navigation
      if (selectedLocation.value?.id !== location.id) {
        selectedLocation.value = location;
        selectedLocationId.value = location.id;
      }
    }
  }

  const selectSubcategoryAndNavigate = async (subcategoryOrSlugOrId: any) => {
    let subcategory = null;
    if (typeof subcategoryOrSlugOrId === 'object') {
      subcategory = subcategoryOrSlugOrId;
    } else if (typeof subcategoryOrSlugOrId === 'string') {
      subcategory = filtersStore.subcategories.find(s => s.slug === subcategoryOrSlugOrId) ||
                    filtersStore.subcategories.find(s => s.id === Number(subcategoryOrSlugOrId));
    } else if (typeof subcategoryOrSlugOrId === 'number') {
      subcategory = filtersStore.subcategories.find(s => s.id === subcategoryOrSlugOrId);
    }

    if (subcategory) {
      // Navigate first to avoid URL conflicts
      await navigateBasedOnSelections(undefined, undefined, subcategory.slug)

      // Update state after navigation
      selectedSubcategory.value = subcategory;
      selectedSubcategoryId.value = subcategory.id;
    }
  }

  // Legacy functions for backward compatibility (without navigation)
  function selectCategory(categoryOrSlugOrId: any) {
    let category = null;
    if (typeof categoryOrSlugOrId === 'object') {
      category = categoryOrSlugOrId;
    } else if (typeof categoryOrSlugOrId === 'string') {
      category = filtersStore.categories.find(c => c.slug === categoryOrSlugOrId) ||
                 filtersStore.categories.find(c => c.id === Number(categoryOrSlugOrId));
    } else if (typeof categoryOrSlugOrId === 'number') {
      category = filtersStore.categories.find(c => c.id === categoryOrSlugOrId);
    }
    if (category) {
      if (selectedCategory.value?.id !== category.id) {
        selectedCategory.value = category;
        selectedCategoryId.value = category.id;
        selectedSubcategory.value = null;
        selectedSubcategoryId.value = null;
      }
    }
  }

  function selectLocation(locationOrSlugOrId: any) {
    let location = null;
    if (typeof locationOrSlugOrId === 'object') {
      location = locationOrSlugOrId;
    } else if (typeof locationOrSlugOrId === 'string') {
      location = filtersStore.locations.find(l => l.slug === locationOrSlugOrId) ||
                 filtersStore.locations.find(l => l.id === Number(locationOrSlugOrId));
    } else if (typeof locationOrSlugOrId === 'number') {
      location = filtersStore.locations.find(l => l.id === locationOrSlugOrId);
    }
    if (location) {
      if (selectedLocation.value?.id !== location.id) {
        selectedLocation.value = location;
        selectedLocationId.value = location.id;
      }
    }
  }

  function selectSubcategory(subcategoryOrSlugOrId: any) {
    let subcategory = null;
    if (typeof subcategoryOrSlugOrId === 'object') {
      subcategory = subcategoryOrSlugOrId;
    } else if (typeof subcategoryOrSlugOrId === 'string') {
      subcategory = filtersStore.subcategories.find(s => s.slug === subcategoryOrSlugOrId) ||
                    filtersStore.subcategories.find(s => s.id === Number(subcategoryOrSlugOrId));
    } else if (typeof subcategoryOrSlugOrId === 'number') {
      subcategory = filtersStore.subcategories.find(s => s.id === subcategoryOrSlugOrId);
    }
    if (subcategory) {
      selectedSubcategory.value = subcategory;
      selectedSubcategoryId.value = subcategory.id;
    }
  }

  // Clear selections
  function clearSelections() {
    selectedCategory.value = null
    selectedLocation.value = null
    selectedSubcategory.value = null
    selectedCategoryId.value = null
    selectedLocationId.value = null
    selectedSubcategoryId.value = null
    updateQueryParams(null, null, null)
  }

  // Fetch subcategories
  async function fetchSubcategories() {
    if (!canFetchSubcategories.value) return
    await filtersStore.fetchSubcategories(selectedCategory.value.id)
  }

  // Fetch subcategory details
  async function fetchSubcategoryDetails(subcategoryId: number) {
    await filtersStore.fetchSubcategoryDetails(subcategoryId)
  }

  // Select a subcategory by id (async)
  async function selectSubcategoryById(id: number) {
    selectedSubcategoryId.value = id
    return await fetchSubcategoryDetails(id)
  }

  return {
    // States
    selectedCategory,
    selectedSubcategory, // This is now only from the store
    selectedLocation,
    selectedCategoryId,
    selectedLocationId,
    selectedSubcategoryId,

    categoryId,
    subcategoryId,
    locationId,
    categorySlug,
    subcategorySlug,
    locationSlug,

    // Centralized navigation functions
    selectCategoryAndNavigate,
    selectLocationAndNavigate,
    selectSubcategoryAndNavigate,
    navigateBasedOnSelections,
    checkAndRedirect,

    // Change functions
    changeCategory,
    changeLocation,
    changeSubcategory,

    // Legacy actions (without navigation)
    selectCategory,
    selectLocation,
    selectSubcategory,
    selectSubcategoryById,
    fetchSubcategories,
    fetchSubcategoryDetails,
    clearSelections
  }
}