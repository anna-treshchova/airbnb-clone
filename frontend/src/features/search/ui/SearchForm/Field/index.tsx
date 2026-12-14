import type { ReactNode } from 'react'
import { usePageContext } from '@/shared/hooks/usePageContext';
import { SearchFieldLabel } from '../../../model';
import styles from './Field.module.scss';

interface FieldProps {
    label: SearchFieldLabel;
    isActive?: boolean;
    children?: ReactNode;
}

export const Field = ({ label, isActive, children }: FieldProps) => {
    const { isWIP } = usePageContext();

    return (
        <div className={`${styles.field} ${isActive ? styles.active : ''}`}>
            <div className={styles.title}>{label}</div>
            {isWIP ? <div className={styles.stub}/> : children}
        </div>
    )
}