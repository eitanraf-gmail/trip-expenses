import { json } from "../_lib.js";
import { myPots } from "../_store.js";

// Who am I, am I registered, which pots do I belong to
export async function onRequestGet({ env, data }) {
  return json({
    email: data.email,
    isAdmin: data.isAdmin,
    me: data.me,
    pots: data.me ? await myPots(env, data.me.id) : [],
  });
}
