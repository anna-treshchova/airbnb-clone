import {
    useState,
    useEffect,
    useRef,
    type MouseEvent,
    type AnimationEvent
} from 'react';

import { useScrollLock } from '../../hooks/useScrollLock';

type UseModalProps = {
    isOpen: boolean;
    handleClose: () => void;
    onExited?: () => void;
}

const MOBILE_TOP_GAP = 20;

export const useModal = ({ isOpen, handleClose, onExited }: UseModalProps) => {
    const [isRendered, setIsRendered] = useState(isOpen);
    const isMouseDownInside = useRef(false);

    const modalHeaderRef = useRef<HTMLDivElement>(null);

    useScrollLock(isOpen);

    useEffect(() => {
        if (isOpen) setIsRendered(true);
    }, [isOpen])

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') handleClose();
        }

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, handleClose]);

    useEffect(() => {
        if (!isOpen) return;

        const viewport = window.visualViewport;
        if (!viewport) return;

        const updateModalHeaderOffset = () => {
            if (!modalHeaderRef.current) return;
            const offset = viewport.offsetTop - MOBILE_TOP_GAP;
            modalHeaderRef.current.style.translate = offset > 0 ? `0 ${offset}px` : '';
        }

        updateModalHeaderOffset();
        viewport.addEventListener('resize', updateModalHeaderOffset);
        viewport.addEventListener('scroll', updateModalHeaderOffset);

        return () => {
            viewport.removeEventListener('resize', updateModalHeaderOffset);
            viewport.removeEventListener('scroll', updateModalHeaderOffset);
        }
    }, [isOpen]);

    const handleAnimationEnd = (e: AnimationEvent<HTMLDivElement>) => {
        if (e.target !== e.currentTarget) return;

        if (!isOpen ) {
            setIsRendered(false);
            onExited?.();
        }
    }

    const handleContentMouseDown = () => {
        isMouseDownInside.current = true;
    }

    const handleOverlayMouseDown = (e: MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            isMouseDownInside.current = false;
        }
    };

    const handleOverlayMouseUp = (e: MouseEvent<HTMLDivElement>) => {
        if (isMouseDownInside.current) {
            isMouseDownInside.current = false;
            return;
        }

        if (e.target === e.currentTarget) handleClose();
    };

    return ({
        isRendered,
        modalHeaderRef,
        handleContentMouseDown,
        handleOverlayMouseDown,
        handleOverlayMouseUp,
        handleAnimationEnd
    })
}