<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Keep local scheduling persistence behind `agendamentoService` and key ownership by normalized email; this isolates accounts and allows a future API adapter.
- Enforce scheduling, rating and card-expiry rules in pure service helpers as well as UI; presentation alone cannot prevent invalid mutations.
- Treat `/admin` as an openly labeled local simulator available to signed-in demo users, never as an admin authorization boundary; real administration requires server-validated roles.
- Generate receipt QR/PDF on demand in browser event/effect boundaries; these contain booking identification rather than authenticated check-in or proof of payment.
