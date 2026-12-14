export const SEARCH_FIELD_NAMES = {
    DESTINATION: 'destination',
    DATES: 'dates',
    GUESTS: 'guests',
} as const;

export const SEARCH_FIELDS_CONFIG = {
    [SEARCH_FIELD_NAMES.DESTINATION]: {
        label: 'Where',
        scrolledText: 'Anywhere',
        emptySearchText: 'Hotels nearby'
    },
    [SEARCH_FIELD_NAMES.DATES]: {
        label: 'When',
        scrolledText: 'Anytime',
        emptySearchText: 'Any week'
    },
    [SEARCH_FIELD_NAMES.GUESTS]: {
        label: 'Who',
        scrolledText: 'Add guests',
        emptySearchText: 'Add guests'
    }
} as const;

export type SearchFieldConfig = typeof SEARCH_FIELDS_CONFIG;
export type SearchFieldName = keyof typeof SEARCH_FIELDS_CONFIG;
export type SearchFieldLabel = typeof SEARCH_FIELDS_CONFIG[keyof typeof SEARCH_FIELDS_CONFIG]['label'];