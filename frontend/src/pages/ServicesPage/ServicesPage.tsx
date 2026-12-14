import { Container } from '@/shared/ui/Container';
import { Fallback } from '@/shared/ui/Fallback';
import styles from './ServicesPage.module.scss';

export const ServicesPage = () => {
    return (
        <div className={styles.servicesPage}>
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