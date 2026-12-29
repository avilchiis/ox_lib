# How to call it

There are two ways. Both do the same thing.

## With lib

Add ox_lib to the `fxmanifest.lua` of your script:

```lua
shared_script '@ox_lib/init.lua'
lua54 'yes'
```

Then use `lib` in any client file:

```lua
lib.notify({ title = 'Greenhouse', description = 'The door is open.' })
```

## With exports

You don't need to add anything to your manifest. Every function has an export with the same name:

```lua
exports.ox_lib:notify({ title = 'Greenhouse', description = 'The door is open.' })
```

From JavaScript:

```js
exports.ox_lib.notify({ title: 'Greenhouse', description: 'The door is open.' })
```

The examples in these pages use `lib`. To use an export, change `lib.` to `exports.ox_lib:`.

## From the server

The interface runs on the client. Notifications can be sent straight from the server:

```lua
lib.notify(source, { title = 'Delivery complete', type = 'success' })
```

Without `lib` on the server, use the event:

```lua
TriggerClientEvent('ox_lib:notify', source, { title = 'Delivery complete', type = 'success' })
```

For everything else, trigger your own client event and call the function there.

## Functions that wait

These stop your code until the player answers or the action ends:

`progressBar`, `progressCircle`, `inputDialog`, `alertDialog`, `skillCheck` and `quickRequest`

Call them inside an event, a command, a callback or a `CreateThread`.

{% hint style="warning" %}
What comes back was decided on the player's computer. Check prices, items and distances again on the server.
{% endhint %}
