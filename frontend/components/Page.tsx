import type { PropsWithChildren } from 'react';
import React from 'react';

function Page({ children }: PropsWithChildren) {
    return (
        <html>
            <head>
                <meta charSet="utf-8" />
                <title>Secret Santa 🎅</title>
                <meta name="description" content="Secret Santa" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1"
                />
                <link
                    rel="stylesheet"
                    href="https://cdn.simplecss.org/simple.min.css"
                />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Bungee&family=Chakra+Petch:wght@400;500;700&family=Press+Start+2P&display=swap"
                    rel="stylesheet"
                />
                <link
                    rel="stylesheet"
                    href="./public/assets/css/santa.css"
                    type="text/css"
                    media="screen"
                />
            </head>
            <body>
                <canvas id="snow-canvas"></canvas>
                <div className="container">
                    <h1>
                        <a href="/" className="nodecorate">
                            Secret Santa 🎁
                        </a>
                    </h1>
                    {children}
                </div>
                <script
                    type="text/javascript"
                    src="./public/assets/js/pixel-background.js"
                    defer
                ></script>
            </body>
        </html>
    );
}
export default Page;
