import { GraphQLObjectType, GraphQLSchema } from "graphql";
import postQuary from "./Schemas/Quary/post.quary.js";
export const mainSchema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "QuarySchema",
        description: "This is the Main Quary Schema",
        fields: {
            ...postQuary.postRegister()
        }
    })
});
