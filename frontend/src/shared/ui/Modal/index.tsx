import { useRef, useEffect, type ReactNode } from 'react';

import CloseIcon from '../../assets/icons/close.svg?react';
import BackIcon from '../../assets/icons/back.svg?react';

import { useScrollLock } from '../../hooks/useScrollLock';
import { Portal } from '../Portal';
import { CircleButton } from '../CircleButton';

import { useModal } from './useModal';
import styles from './Modal.module.scss';

type ModalProps = {
    isOpen: boolean;
    handleClose: () => void;
    onExited?: () => void;
    handleBack?: () => void;
    children: ReactNode;
}

const MOBILE_TOP_GAP = 40;

export const Modal = ({
    isOpen,
    handleClose,
    onExited,
    handleBack,
    children
}: ModalProps) => {
    const headerRef = useRef<HTMLDivElement>(null);

   const {
       isRendered,
       handleContentMouseDown,
       handleOverlayMouseDown,
       handleOverlayMouseUp,
       handleAnimationEnd
   } = useModal({ isOpen, handleClose, onExited });

    useScrollLock(isOpen);

    useEffect(() => {
        if (!isOpen) return;

        const viewport = window.visualViewport;
        if (!viewport) return;

        const updateHeaderOffset = () => {
            if (!headerRef.current) return;
            const offset = viewport.offsetTop - MOBILE_TOP_GAP;
            headerRef.current.style.translate = offset > 0 ? `0 ${offset}px` : '';
        }

        updateHeaderOffset();
        viewport.addEventListener('resize', updateHeaderOffset);
        viewport.addEventListener('scroll', updateHeaderOffset);

        return () => {
            viewport.removeEventListener('resize', updateHeaderOffset);
            viewport.removeEventListener('scroll', updateHeaderOffset);
        }
    }, [isOpen]);

    if (!isRendered) return null;

    return (
        <Portal>
            <div
                className={styles.overlay}
                data-animation={isOpen ? 'entering' : 'exiting'}
                role='dialog'
                aria-modal='true'
                onMouseDown={handleOverlayMouseDown}
                onMouseUp={handleOverlayMouseUp}
                onAnimationEnd={handleAnimationEnd}
            >
                <div
                    className={styles.window}
                    onMouseDown={handleContentMouseDown}
                >
                    <div
                        ref={headerRef}
                        className={`${styles.header} ${handleBack ? styles.between : ''}`}
                    >
                        {handleBack && (
                            <CircleButton
                                variant='ghost'
                                size='md'
                                hover='bg'
                                onClick={handleBack}
                                aria-label='Go back'
                            >
                                <BackIcon />
                            </CircleButton>
                        )}

                        <CircleButton
                            variant='ghost'
                            size='md'
                            hover='bg'
                            onClick={handleClose}
                            aria-label='Close'
                        >
                            <CloseIcon />
                        </CircleButton>
                    </div>

                    <div className={styles.content}>
                        {children}
                    </div>
                </div>
            </div>
        </Portal>
    )
}