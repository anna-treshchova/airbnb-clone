import { useState, useLayoutEffect, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigationType } from 'react-router';
import { useShallow } from 'zustand/react/shallow';

import { useUIStore, selectUIActions, type UIState } from '@/shared/model/uiStore';
import { useScrollLock } from '@/shared/hooks/useScrollLock';
import { getPageContext, type PageContext  } from '@/shared/lib/page-context';
import { getSavedScrollY } from '@/shared/lib/scroll';
import {
    hasHeaderPassedTransformThreshold,
    TRANSFORM_HEADER_SENTINEL_HEIGHT
} from '@/shared/lib/header-metrics';

import { useFetchMeQuery, type User } from '@/entities/user';

import { selectHasToken, useAuthModalTrigger } from '@/features/auth';
import {
    useRecentSearchStore,
    selectRecentSearchActions,
    type RecentSearchActions
} from '@/features/recentSearch';

import { useHeaderObservers, type HeaderObservers } from './useHeaderObservers';
import { useHeaderTransitions, type HeaderRootRef } from './useHeaderTransitions';

interface UseHeaderReturn {
    data: {
        me: User | undefined;
    },
    pageContext: PageContext;
    uiState: {
        isMobile: boolean;
        isHeaderCollapsed: UIState['isHeaderCollapsed'];
        hasHeaderOverlay: UIState['hasHeaderOverlay'];
        isMainContentLifted: UIState['isMainContentLifted'];
        isNavHidden: boolean;
        areNavIconsHidden: boolean;
    },
    actions: {
        expandHeader: () => void;
        collapseHeader: () => void;
        initRecentSearch: RecentSearchActions['initRecentSearch'];
    },
    refs: {
        headerSentinelRef: HeaderObservers['headerSentinelRef'];
        navSentinelRef: HeaderObservers['navSentinelRef'];
        headerRootRef: HeaderRootRef
    }
}

export const useHeader = (): UseHeaderReturn => {
    //React Routing
    const { pathname, search, state } = useLocation();
    const navType = useNavigationType();

    const { isHub, pageType, isWIP } = getPageContext(pathname, search);

    // Global UI Store (Zustand)
    const {
        isMobile,
        isHeaderCollapsed,
        hasHeaderOverlay,
        isMainContentLifted
    } = useUIStore(
        useShallow((state) => ({
            isMobile: state.screen === 'mob',
            isHeaderCollapsed: state.isHeaderCollapsed,
            hasHeaderOverlay: state.hasHeaderOverlay,
            isMainContentLifted: state.isMainContentLifted,
        }))
    );
    const { setHeaderState, setMainContentLifted } = useUIStore(selectUIActions);

    // Feature Stores (Zustand)
    const { initRecentSearch } = useRecentSearchStore(selectRecentSearchActions);

    // Redux / RTK Query data
    const hasToken = useSelector(selectHasToken);
    const { currentData: { me } = {} } = useFetchMeQuery(undefined, { skip: !hasToken });

    // Local State
    const [hasPassedThreshold] = useState(() => {
        const screen = useUIStore.getState().screen;
        const hasTopSlot = Boolean(useRecentSearchStore.getState().recentSearch);

        return hasHeaderPassedTransformThreshold(screen, pageType, hasTopSlot );
    });

    const [isNavHidden, setIsNavHidden] = useState(isMobile && isHub && hasPassedThreshold);
    const [areNavIconsHidden, setAreNavIconsHidden] = useState(false);

    //Mutable State Refs
    const isFistLoad = useRef(true);
    const prevIsHub = useRef(isHub);

    // Initial state
    const isForcedToCollapse = isMobile || !isHub;
    const initialIsHeaderCollapsed = isForcedToCollapse || hasPassedThreshold;
    const actualIsHeaderCollapsed = isFistLoad.current
        ? initialIsHeaderCollapsed
        : isHeaderCollapsed;

    //DOM Refs
    const headerRootRef = useHeaderTransitions(state);
    const { headerSentinelRef, navSentinelRef } = useHeaderObservers({
        isHub,
        isMobile,
        isHeaderCollapsed: actualIsHeaderCollapsed,
        setIsNavHidden,
        setAreNavIconsHidden,
    });

    // Custom Hooks
    useAuthModalTrigger(state);
    const lockedScrolly = useScrollLock(isMobile && !isHeaderCollapsed);

    // Effects
    useLayoutEffect(() => {
        if (isFistLoad.current) {
            isFistLoad.current = false;

            setHeaderState({
                isHeaderCollapsed: isForcedToCollapse ? true : hasPassedThreshold,
                isMainContentLifted: isForcedToCollapse ? false : hasPassedThreshold
            });
            return;
        }

        const justEnteredHub = !prevIsHub.current && isHub;
        prevIsHub.current = isHub;

        if (isForcedToCollapse) {
            setHeaderState({ isHeaderCollapsed: true, isMainContentLifted: false });
            return;
        }

        let expectedScroll = window.scrollY;

        if (justEnteredHub) {
            expectedScroll = navType === 'POP' ? getSavedScrollY() : 0;
        }

        if (expectedScroll <= TRANSFORM_HEADER_SENTINEL_HEIGHT.tab) {
            setHeaderState({ isHeaderCollapsed: false, isMainContentLifted: false });
        } else {
            setHeaderState({ isHeaderCollapsed: true, isMainContentLifted: true });
        }
    }, [
        isHub,
        navType,
        isForcedToCollapse,
        hasPassedThreshold,
        setHeaderState,
        setMainContentLifted
    ]);

    useEffect(() => {
        if (!isWIP) return;

        if (!isHeaderCollapsed && isMobile) {
            setHeaderState({ isHeaderCollapsed: true })
        }
    }, [isWIP])

    //Handlers
    const expandHeader = () => {
        setHeaderState({
            isHeaderCollapsed: false,
            hasHeaderOverlay: true
        })
    }

    const collapseHeader = () => {
        if (isMobile && lockedScrolly > 0) {
            setIsNavHidden(true)
            setAreNavIconsHidden(true)
        }
        setHeaderState({ isHeaderCollapsed: true })
    }

    return {
        data: { me },
        pageContext: { isHub, pageType, isWIP },
        uiState: {
            isMobile,
            isHeaderCollapsed,
            hasHeaderOverlay,
            isMainContentLifted,
            isNavHidden,
            areNavIconsHidden
        },
        actions: { expandHeader, collapseHeader, initRecentSearch },
        refs: { headerSentinelRef, navSentinelRef, headerRootRef }
    }
}