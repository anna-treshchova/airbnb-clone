import { useMemo, useState, useCallback } from 'react';

import { EMPTY_ARRAY } from '@/shared/constants/empty';
import { selectIsMobile, selectUIActions, useUIStore } from '@/shared/model/uiStore';

import { useGetDestinationsQuery, type Destination } from '@/entities/destinations';

import { getDestLabel } from '../../lib';
import {
    useSearchFormStore,
    selectFormState,
    selectGuests,
    selectSearchFormActions,
    type FormState,
    type FormActions,
    type SearchFieldName,
} from '../../model';


type ActiveField = SearchFieldName | null;
type HandleFieldOpenChange = (field: SearchFieldName, open: boolean) => void;

interface SearchFormReturn {
    formState: FormState;
    guests: number;
    destinations: Destination[];
    activeField: ActiveField;
    setFields: FormActions['setFields'];
    setGuestCategory: FormActions['setGuestCategory'];
    resetFormState: FormActions['resetFormState'];
    handleFieldOpenChange: HandleFieldOpenChange;
}

export const useSearchForm = (): SearchFormReturn => {
    const { data } = useGetDestinationsQuery();
    const destinations = data ?? EMPTY_ARRAY;

    const [activeField, setActiveField] = useState<ActiveField>(null);

    const isMobile = useUIStore(selectIsMobile);
    const { setHeaderOverlay } = useUIStore(selectUIActions);

    const formState = useSearchFormStore(selectFormState);
    const guests = useSearchFormStore(selectGuests);

    const {
        setFields,
        setGuestCategory,
        resetFormState
    } = useSearchFormStore(selectSearchFormActions);

    const { destination } = formState;

    const destLabel = useMemo(() => {
        if (destination.label) return destination.label;
        if (!destination.id) return null;

        return getDestLabel(destinations, destination.id);
    }, [destinations, destination]);

    const handleFieldOpenChange: HandleFieldOpenChange = useCallback((field, open) => {
        if (!isMobile) return;

        setActiveField(open ? field : null);
        setHeaderOverlay(open)
    }, [isMobile]);

    return {
        formState: {
            ...formState,
            destination: { id: destination.id, label: destLabel }
        },
        guests,
        destinations,
        activeField,
        setFields,
        setGuestCategory,
        resetFormState,
        handleFieldOpenChange,
    }
}