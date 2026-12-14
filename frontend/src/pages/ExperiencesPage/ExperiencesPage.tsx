import { Container } from '@/shared/ui/Container';
import { Fallback } from '@/shared/ui/Fallback';
import styles from './ExperiencesPage.module.scss';

export const ExperiencesPage = () => {
    return (
        <div className={styles.experiencesPage}>
            <Container>
                <Fallback
                    variant='soon'
                    title='Coming soon'
                    description="We're working on this page. Check back soon."
                />
            </Container>
        </div>
    )
}