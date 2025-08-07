- Use ES modules (import/export) syntax, not CommonJS (require)
- Destructure imports when possible (eg. import { foo } from 'bar')
- directory structure will always like {name}/index.ts and make related things in nested diretories
- never use Classes in the code, use functional approach.
- access database from repositories only and in controller or anywhere call all the functions and logics will be alwaysin service
- import all the things from main directory like /types, /models, /services, /repositories as it will have all exports 
- i will tell you which api endpoint to create, don't create any other endpoints by your own.
- make sure types should always create in src/types folder     
- for api response use global function only and structure should be same for entire apis
- make similar controller functions structure.
- make sure types always declare in src/types folder only
- when adding new features, always create separate branches for different functionalities to maintain clean and organized version control
- always use createError function to create errors in the entire application.
- write validations always in middleware directory
- always use joi for validation in middlewares. 

Above all instructions are very very IMPORTANT!