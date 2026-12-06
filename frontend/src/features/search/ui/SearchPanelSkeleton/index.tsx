import { SEARCH_FIELDS_CONFIG } from '../../model';
import { SearchSummarySkeleton } from '../SearchSummary/SearchSummarySkeleton';
import { SearchFormSkeleton } from '../SearchForm/SearchFormSkeleton';
import styles from './SearchPanelSkeleton.module.scss';

export const SearchPanelSkeleton = () => {
    return (
        <div className={styles.panelSkeleton}>
            <SearchFormSkeleton searchFieldsConfig={SEARCH_FIELDS_CONFIG} />
            <SearchSummarySkeleton searchFieldsConfig={SEARCH_FIELDS_CONFIG} />
        </div>
    )
}