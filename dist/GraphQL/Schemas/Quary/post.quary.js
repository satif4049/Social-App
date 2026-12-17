import { GraphQLList } from "graphql";
import { postArgs } from "../../Args/post.args.js";
import postResolve from "../../Resolvers/post.resolve.js";
import { postTyps } from "../../Typs/post.type.js";
class PostQuary {
    postRegister() {
        return {
            listPosts: {
                type: new GraphQLList(postTyps),
                args: postArgs,
                resolve: postResolve.listPots,
            },
        };
    }
}
export default new PostQuary();
