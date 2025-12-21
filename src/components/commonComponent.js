// Layout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import ResponsiveAppHeaderBar from './header';


const Layout = () => {
    return (
        <>
            <ResponsiveAppHeaderBar />
            <main>
                <Outlet /> 
            </main>
        </>
    );
};

export default Layout;
