import { useEffect, useState } from 'react';

export const useScrollLock = (isLocked: boolean): number => {
    const [lockedScrolly, setLockedScrolly] = useState(0);

    useEffect(() => {
        if (!isLocked) {
            setLockedScrolly(0);
            return;
        }

        const scrollY = window.scrollY;
        setLockedScrolly(scrollY);

        const originalBodyOverflow = document.body.style.overflow;
        const originalBodyPosition = document.body.style.position;
        const originalBodyTop = document.body.style.top;
        const originalBodyWidth = document.body.style.width;

        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = '100%';

        let startY = 0;

        const handleTouchStart = (e: TouchEvent) => {
            startY = e.touches[0].clientY;
        };

        const preventTouchMove = (e: TouchEvent) => {
            const target = e.target as Element;
            const scrollContainer = target.closest('.rc-virtual-list-holder');

            if (!scrollContainer) {
                e.preventDefault();
                return;
            }

            const currentY = e.touches[0].clientY;
            const isScrollingUp = currentY > startY;
            const isScrollingDown = currentY < startY;

            const isAtTop = scrollContainer.scrollTop <= 0;
            const isAtBottom =
                scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight - 1;

            if ((isAtTop && isScrollingUp) || (isAtBottom && isScrollingDown)) {
                e.preventDefault();
            }
        };

        document.addEventListener('touchstart', handleTouchStart);
        document.addEventListener('touchmove', preventTouchMove, { passive: false });

        return () => {
            document.removeEventListener('touchstart', handleTouchStart);
            document.removeEventListener('touchmove', preventTouchMove);

            document.body.style.overflow = originalBodyOverflow;
            document.body.style.position = originalBodyPosition;
            document.body.style.top = originalBodyTop;
            document.body.style.width = originalBodyWidth;

            window.scrollTo({ top: scrollY, behavior: 'instant' });
        };
    }, [isLocked]);

    return lockedScrolly;
};