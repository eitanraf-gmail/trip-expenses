import { json } from "../_lib.js";

export function onRequestGet({ data }) {
  return json({ me: data.user, users: data.users.map(({ key, name }) => ({ key, name })) });
}
