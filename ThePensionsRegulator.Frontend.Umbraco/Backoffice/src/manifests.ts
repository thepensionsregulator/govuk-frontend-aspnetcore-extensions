export const manifests: Array<UmbExtensionManifest> = [
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprAddressLookup',
        name: "Block editor custom view for 'Address lookup' blocks",
        element: () => import('./blocks/views/tpr-address-lookup'),
        forContentTypeAlias: 'tprAddressLookup'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprBackToMenu',
        name: "Block editor custom view for 'Back to menu' blocks",
        element: () => import('./blocks/views/tpr-back-to-menu'),
        forContentTypeAlias: 'tprBackToMenu'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprBox',
        name: "Block editor custom view for 'Box' blocks",
        element: () => import('./blocks/views/tpr-box'),
        forContentTypeAlias: ['tprBox','tprNestedBox']
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprDocument',
        name: "Block editor custom view for 'Document' blocks",
        element: () => import('./blocks/views/tpr-document'),
        forContentTypeAlias: 'tprDocument'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprDocuments',
        name: "Block editor custom view for 'Documents' blocks",
        element: () => import('./blocks/views/tpr-documents'),
        forContentTypeAlias: 'tprDocuments'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprFeaturedImage',
        name: "Block editor custom view for 'Featured image' blocks",
        element: () => import('./blocks/views/tpr-featured-image'),
        forContentTypeAlias: 'tprFeaturedImage'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprHeaderMenuItem',
        name: "Block editor custom view for 'Header menu item' blocks",
        element: () => import('./blocks/views/tpr-header-menu-item'),
        forContentTypeAlias: 'tprHeaderMenuItem'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprHeaderMenuChildItem',
        name: "Block editor custom view for 'Header menu child item' blocks",
        element: () => import('./blocks/views/tpr-header-menu-item'),
        forContentTypeAlias: 'tprHeaderMenuChildItem'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprImage',
        name: "Block editor custom view for 'Image' blocks",
        element: () => import('./blocks/views/tpr-image'),
        forContentTypeAlias: 'tprImage'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprNavigationalLinks',
        name: "Block editor custom view for 'Navigational links' blocks",
        element: () => import('./blocks/views/tpr-navigational-links'),
        forContentTypeAlias: 'tprNavigationalLinks'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprRelatedLinks',
        name: "Block editor custom view for 'Related links' blocks",
        element: () => import('./blocks/views/tpr-related-links'),
        forContentTypeAlias: 'tprRelatedLinks'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprSearchResults',
        name: "Block editor custom view for 'Search results' blocks",
        element: () => import('./blocks/views/tpr-search-results'),
        forContentTypeAlias: 'tprSearchResults'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprSectionCards',
        name: "Block editor custom view for 'Section cards' blocks",
        element: () => import('./blocks/views/tpr-section-cards'),
        forContentTypeAlias: 'tprSectionCards'
    }, 
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprSessionTimeoutVariant',
        name: "Block editor custom view for 'Session timeout' blocks",
        element: () => import('./blocks/views/tpr-session-timeout'),
        forContentTypeAlias: 'tprSessionTimeoutVariant'
    },
    {
        type: 'blockEditorCustomView',
        alias: 'ThePensionsRegulator.GovUk.Frontend.Umbraco.BlockEditorViews.tprYouTubeVideo',
        name: "Block editor custom view for 'YouTube video' blocks",
        element: () => import('./blocks/views/tpr-youtube-video'),
        forContentTypeAlias: 'tprYouTubeVideo'
    }
];