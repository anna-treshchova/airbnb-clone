import { useSelector, useDispatch } from 'react-redux';

import { useUIStore, selectIsMobile } from '@/shared/model/uiStore';
import { useDelayedExit } from '@/shared/hooks/useDelayedExit';
import { usePageContext } from '@/shared/hooks/usePageContext';
import { PAGE_TYPES } from '@/shared/lib/page-context';

import {
    useAuthStore,
    useAuthEffects,

    setError,
    selectErrorMessageByStep,

    selectAuthStep,
    selectCodeValue,
    selectIsErrorAlertVisible,
    selectIsSuccessAlertVisible,

    type ErrorMessageByStep,
    type StateWithAuth
} from '../../model';

import { AUTH_STEPS, type AuthStep } from '../../constants';

const ALERT_SHADOW_TOP = 40;
const ALERT_HIDE_BUFFER = 5;

const errorAlertOffset = {
    desktop: {
        hidden: `calc(100% + ${ALERT_SHADOW_TOP}px + ${ALERT_HIDE_BUFFER}px)`,
        visible: {
            email: '-18px',
            code: {
                empty: '-48px',
                started: '-96px'
            }
        }
    },
    mobile: {
        hidden: {
            withTabBar: '100%',
            withoutTabBar: `calc(100% + ${ALERT_SHADOW_TOP}px + ${ALERT_HIDE_BUFFER}px)`
        },
        visible: {
            withTabBar: '-100px',
            withoutTabBar: '-60px'
        }
    }
} as const;

const successAlertOffset = {
    hidden: {
        withTabBar: '100%',
        withoutTabBar: `calc(100% + ${ALERT_SHADOW_TOP}px + ${ALERT_HIDE_BUFFER}px)`
    },
    visible: {
        withTabBar: '-100px',
        withoutTabBar: '-60px'
    }
} as const;

type GetErrorOffsetParams = {
    isMobile: boolean;
    hasTabBar: boolean;
    isVisible: boolean;
    step: AuthStep;
    isCodeEmpty: boolean;
}

const getErrorAlertOffset = ({
    isMobile,
    hasTabBar,
    isVisible,
    step,
    isCodeEmpty
}: GetErrorOffsetParams) => {
    if (isMobile) {
        const visibilityKey = isVisible ? 'visible' : 'hidden';
        const tabBarKey = hasTabBar ? 'withTabBar' : 'withoutTabBar';

        return errorAlertOffset.mobile[visibilityKey][tabBarKey];
    }

    if (!isVisible) {
        return errorAlertOffset.desktop.hidden;
    }

    if (step === AUTH_STEPS.EMAIL) {
        return errorAlertOffset.desktop.visible.email;
    }

    return isCodeEmpty
        ? errorAlertOffset.desktop.visible.code.empty
        : errorAlertOffset.desktop.visible.code.started;
}

type GetSuccessOffsetParams = {
    isVisible: boolean;
    hasTabBar: boolean;
}

const getSuccessAlertOffset = ({
    isVisible,
    hasTabBar
}: GetSuccessOffsetParams) => {
    const visibilityKey = isVisible ? 'visible' : 'hidden';
    const tabBarKey = hasTabBar ? 'withTabBar' : 'withoutTabBar';

    return successAlertOffset[visibilityKey][tabBarKey];
}

interface AuthContentReturn {
    step: AuthStep;
    isMobile: boolean;
    isCodeEmpty: boolean;

    errorYOffset: ReturnType<typeof getErrorAlertOffset>;
    successYOffset: ReturnType<typeof getSuccessAlertOffset>,

    uiErrorMessage: ErrorMessageByStep
    uiErrorAlertVisible: boolean;
    uiSuccessAlertVisible: boolean;

    clearError: () => void;
}

export const useAuthContent = (): AuthContentReturn => {
    const dispatch = useDispatch();
    const { pageType } = usePageContext();

    useAuthEffects();

    const isMobile = useUIStore(selectIsMobile);

    const step = useAuthStore(selectAuthStep);
    const codeValue = useAuthStore(selectCodeValue);
    const isErrorAlertVisible = useAuthStore(selectIsErrorAlertVisible);
    const isSuccessAlertVisible = useAuthStore(selectIsSuccessAlertVisible);

    const errorMessage = useSelector((state: StateWithAuth) =>
        selectErrorMessageByStep(state, step)
    );

    const uiErrorMessage = useDelayedExit(errorMessage, 600);
    const uiErrorAlertVisible = useDelayedExit(isErrorAlertVisible, 600);
    const uiSuccessAlertVisible = useDelayedExit(isSuccessAlertVisible, 600);

    const clearError = () => {
        dispatch(setError(null));
    }

    const isCodeEmpty = codeValue.length === 0;
    const hasTabBar = pageType !== PAGE_TYPES.details;
    
    const errorYOffset = getErrorAlertOffset({
        isMobile,
        hasTabBar,
        isVisible: isErrorAlertVisible && !!errorMessage,
        step,
        isCodeEmpty
    })

    const successYOffset = getSuccessAlertOffset({
        isVisible: isSuccessAlertVisible,
        hasTabBar
    });

    return {
        step,
        isMobile,
        isCodeEmpty,

        errorYOffset,
        successYOffset,

        uiErrorMessage,
        uiErrorAlertVisible,
        uiSuccessAlertVisible,

        clearError
    }
}