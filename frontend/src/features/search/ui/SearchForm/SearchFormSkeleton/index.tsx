import SearchIcon from '@/shared/assets/icons/search.svg?react';
import type { SearchFieldConfig } from '../../../model';
import styles from './SearchFormSkeleton.module.scss';

interface FormSkeletonProps {
    searchFieldsConfig: SearchFieldConfig;
}

export const SearchFormSkeleton = ({ searchFieldsConfig }: FormSkeletonProps) => {
    return (
        <div className={styles.form}>
            {Object.values(searchFieldsConfig).map(({ label }) => (
                <div key={label} className={styles.field}>
                    <span className={styles.label}>{label}</span>
                    <span className={styles.control} />
                </div>
            ))}
            <div className={styles.button}>
                <SearchIcon />
            </div>
        </div>
    )
}