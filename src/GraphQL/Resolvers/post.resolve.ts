import PostRepository from "../../DB/Repositories/post.repository .js";
 const postRepo: PostRepository = new PostRepository();
 console.log({ postRepo });
   
class PostResolve{
   
    
        async listPots(__:unknown, args:{page?:number , limit?:number }){
            const page = args.page ?? 1;
            const limit = args.limit ?? 10;
            const skip = (page - 1) * limit;
        const data= await postRepo.find({filter:{} , options:{
             limit,
             skip
        }});
        console.log({data});
        
          return  data
            
    
    }
}

export default new PostResolve()