
// Windows temporarily needs this file, https://github.com/module-federation/vite/issues/68

    import {loadShare} from "@module-federation/runtime";
    const importMap = {
      
        "vue": async () => {
          let pkg = await import("__mf__virtual/host__prebuild__vue__prebuild__.js");
            return pkg;
        }
      
    }
      const usedShared = {
      
          "vue": {
            name: "vue",
            version: "3.5.29",
            scope: ["default"],
            loaded: false,
            from: "host",
            async get () {
              if (false) {
                throw new Error(`Shared module '${"vue"}' must be provided by host`);
              }
              usedShared["vue"].loaded = true
              const {"vue": pkgDynamicImport} = importMap
              const res = await pkgDynamicImport()
              const exportModule = {...res}
              // All npm packages pre-built by vite will be converted to esm
              Object.defineProperty(exportModule, "__esModule", {
                value: true,
                enumerable: false
              })
              return function () {
                return exportModule
              }
            },
            shareConfig: {
              singleton: false,
              requiredVersion: "^3.5.29",
              
            }
          }
        
    }
      const usedRemotes = [
                {
                  entryGlobalName: "auth_app",
                  name: "auth_app",
                  type: "module",
                  entry: "http://localhost:5001/mf-manifest.json",
                  shareScope: "default",
                }
          ,
                {
                  entryGlobalName: "dashboard",
                  name: "dashboard",
                  type: "module",
                  entry: "http://localhost:5002/mf-manifest.json",
                  shareScope: "default",
                }
          ,
                {
                  entryGlobalName: "profile",
                  name: "profile",
                  type: "module",
                  entry: "http://localhost:5003/mf-manifest.json",
                  shareScope: "default",
                }
          ,
                {
                  entryGlobalName: "ui",
                  name: "ui",
                  type: "module",
                  entry: "http://localhost:5004/mf-manifest.json",
                  shareScope: "default",
                }
          
      ]
      export {
        usedShared,
        usedRemotes
      }
      