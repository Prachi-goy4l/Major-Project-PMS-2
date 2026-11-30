export const searchableRecordsCache = {
    promise: null
};

export function resetSearchCache() {
    searchableRecordsCache.promise = null;
}
