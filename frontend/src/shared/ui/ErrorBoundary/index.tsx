import { useRouteError, useNavigate, isRouteErrorResponse } from 'react-router';
import { Container } from '../Container';
import { GradientButton } from '../GradientButton';
import { Fallback } from '../Fallback';
import styles from './ErrorBoundary.module.scss';

type ErrorBoundaryProps = {
    isRoot?: boolean;
}
export const ErrorBoundary = ({ isRoot = false }: ErrorBoundaryProps) => {
    const navigate = useNavigate();
    const error = useRouteError();

    let title = 'Oops!';
    let description = isRoot
        ? 'Something went wrong. Please try refreshing the page.'
        : 'Something went wrong. Please refresh the page or go back.';

    if (isRouteErrorResponse(error)) {
        title = String(error.status || 'Oops!');

        if (typeof error.data === 'string') {
            description = error.data;
        } else if (error.data && typeof error.data === 'object' && error.data.message) {
            description = error.data.message;
        }
    }

    const handleClick = () => {
        if (isRoot) {
            window.location.reload();
        } else {
            navigate(-1)
        }
    }

    return (
        <Container>
            <div className={`${styles.errorBoundary} ${isRoot ? styles.root : ''}`}>
                <Fallback
                    variant='error'
                    title={title}
                    description={description}
                >
                    <div className={styles.buttonWrapper}>
                        <GradientButton onClick={handleClick}>
                            {isRoot ? 'Refresh page' : 'Return to last page' }
                        </GradientButton>
                    </div>
                </Fallback>
            </div>
        </Container>
    )
}