import { useNavigate, NavLink } from 'react-router';

import { useUIStore, selectIsAuthModalOpen, selectUIActions } from '@/shared/model/uiStore';
import { HeartIcon } from '@/shared/ui/HeartIcon';
import SearchIcon from '@/shared/assets/icons/search.svg?react';
import UserIcon from '@/shared/assets/icons/user.svg?react';
import { Button } from '@/shared/ui/Button';

import type { User } from '@/entities/user';

import { useLogoutMutation } from '@/features/auth';

import styles from './BottomTabBar.module.scss';

interface TabBarProps {
    me: User | undefined;
}

export const BottomTabBar = ({ me }: TabBarProps) => {
    const navigate = useNavigate();
    const [logout] = useLogoutMutation();

    const isAuthModalOpen = useUIStore(selectIsAuthModalOpen);
    const { openAuthModal, closeAuthModal } = useUIStore(selectUIActions);

    const handleLogout = () => {
        logout()
        navigate('/', { replace: true });
    }

    const handleLogin = () => {
        if (!isAuthModalOpen) {
            openAuthModal()
        } else {
            closeAuthModal()
        }
    }

    const getNavLinkClass = ({ isActive }: { isActive: boolean; }) =>
        `${styles.tabItem} ${isActive && !isAuthModalOpen ? styles.active : ''}`

    return (
       <nav className={styles.tabBar}>
           <NavLink
               to='/'
               onClick={closeAuthModal}
               className={getNavLinkClass}
           >
               <SearchIcon />
               <span>Explore</span>
           </NavLink>
           <NavLink
               to='/wishlist'
               onClick={closeAuthModal}
               className={getNavLinkClass}
           >
               <HeartIcon variant='outline' />
               <span>Wishlist</span>
           </NavLink>
           {me ? (
               <Button
                   size='small'
                   onClick={handleLogout}
                   className={styles.tabItem}
               >
                   <UserIcon />
                   <span>Logout</span>
               </Button>
           ) : (
               <Button
                   size='small'
                   onClick={handleLogin}
                   className={`${styles.tabItem} ${isAuthModalOpen ? styles.active : ''}`}
               >
                   <UserIcon />
                   <span>Login</span>
               </Button>
           )}
       </nav>
    )
}




//
// interface ToggleWishlistButtonProps {
//     itemId: string;
//     itemName: string;
//     isFavorite: boolean;
//     canToggle?: () => boolean;
//     isMobile?: boolean;
//     isDetailsPage?: boolean;
// }
//
// export const ToggleWishlistButton = ({
//                                          itemId,
//                                          itemName,
//                                          isFavorite,
//                                          canToggle,
//                                          isMobile = false,
//                                          isDetailsPage = false,
//                                      }: ToggleWishlistButtonProps) => {
//     const [toggleWishlistItem] = useToggleWishlistItemMutation();
//
//     const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
//         e.stopPropagation();
//         if (canToggle && !canToggle()) return;
//         toggleWishlistItem(itemId);
//     }
//
//     const getIconVariant = (): HeartIconProps['variant'] => {
//         if (isDetailsPage) {
//             return isFavorite ? 'filled' : 'outline';
//         }
//         return isFavorite ? 'filled-overlay' : 'outline-overlay';
//     }
//
//     const iconProps: HeartIconProps = {
//         variant: getIconVariant(),
//         size: isDetailsPage ? 'sm' : 'md',
//         weight: isDetailsPage && isMobile ? 'medium' : 'regular',
//     };
//
//     if (isDetailsPage && !isMobile) {
//         return (
//             <Button size='small' onClick={handleClick}>
//                 <HeartIcon />
//                 <span style={{ marginLeft: '8px' }}>
//                     {isFavorite ? 'Saved' : 'Save'}
//                 </span>
//             </Button>
//         )
//     }

//import { useState, useEffect, useMemo } from 'react';

//
// import { ConfigProvider, Dropdown, type MenuProps } from 'antd';
// import { QuestionCircleOutlined } from '@ant-design/icons';
//
// import { useUIStore, selectIsMobile, selectUIActions } from '@/shared/model/uiStore';


// import styles from './UserMenu.module.scss';
//
// const MENU_KEYS = {
//     HELP: 'help',
//     AUTH: 'auth',
//     LOGOUT: 'logout',
//     WISHLIST: 'wishlist',
// } as const;

// export const UserMenu = ({ me }: UserMenuProps) => {
//     const navigate = useNavigate();
//     const [logout] = useLogoutMutation();
//     const [visible, setVisible] = useState(false);
//
//     const isMobile = useUIStore(selectIsMobile);
//     const { openAuthModal } = useUIStore(selectUIActions);
//
//     const closeMenu = () => setVisible(false);
//
//     useEffect(() => {
//         if (!visible || isMobile) return;
//
//         window.addEventListener('scroll', closeMenu, { passive: true });
//         return () => {
//             window.removeEventListener('scroll', closeMenu);
//         };
//     }, [visible, isMobile]);
//
//     const items: MenuProps['items'] = useMemo(() => [
//         {
//             key: MENU_KEYS.HELP,
//             label: (
//                 <div className={styles.helpItem}>
//                     <QuestionCircleOutlined />
//                     <span>Help Center</span>
//                 </div>
//             ),
//             disabled: true,
//         },
//         { type: 'divider' },
//         ...(me ? [
//             { key: MENU_KEYS.WISHLIST, label: 'Wishlist' },
//             { key: MENU_KEYS.LOGOUT, label: 'Log out'},
//         ] : [
//             { key: MENU_KEYS.AUTH, label: 'Log in or sign up' }
//         ])
//     ], [me])
//
//     const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
//         if (key === MENU_KEYS.AUTH) {
//             openAuthModal();
//         }
//         if (key === MENU_KEYS.LOGOUT) {
//             logout()
//             navigate('/', { replace: true });
//         }
//         if (key === MENU_KEYS.WISHLIST) {
//             navigate('/wishlist');
//         }
//     };
//
//     return (
//         <ConfigProvider
//             theme={{
//                 components: {
//                     Dropdown: {
//                         paddingBlock: 8,
//                         colorText: '#222222',
//                         colorTextDisabled: '#b0b0b0',
//                         fontFamily: 'Inter, sans-serif',
//                         borderRadiusLG: 14
//                     }
//                 }
//             }}
//         >
//             <Dropdown
//                 menu={{
//                     items,
//                     onClick: handleMenuClick,
//                 }}
//                 trigger={['click']}
//                 classNames={{ root: styles.customDropdown }}
//                 placement='bottomRight'
//                 transitionName=''
//                 open={visible}
//                 onOpenChange={setVisible}
//             >
//                 <button className={styles.userButton}>
//                     <BurgerIcon />
//                 </button>
//             </Dropdown>
//         </ConfigProvider>
//     )
// }