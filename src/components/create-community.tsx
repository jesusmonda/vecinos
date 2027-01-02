import { useState } from 'react';
import { ErrorText, Field, Select, Sheet, options } from '@/components/forms';
import { Button, T } from '@/components/ui';
import { communityGroupName, isGlobal } from '@/data/access';
import type { Scope } from '@/data/model';
import { useDemo } from '@/data/demo-context';
import { id } from '@/data/time';

export function CreateCommunity({ close, created }: { close: () => void; created: (scope: Scope) => void }) {
  const { data, change, role } = useDemo();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [kind, setKind] = useState<'global' | 'block'>('global');
  const globals = (Object.keys(data.communities) as Scope[]).filter(isGlobal);
  const [parent, setParent] = useState<Scope>(globals[0] ?? 'global');
  const [error, setError] = useState('');
  function save() {
    if (role !== 'admin') return;
    if (!name.trim() || !address.trim()) { setError('Introduce el nombre y la dirección.'); return; }
    const general = kind === 'global';
    const scope = `${general ? 'global' : 'block'}-${id()}` as Scope;
    const community = { name: name.trim(), address: address.trim(), subtitle: general ? 'Comunidad general' : 'Comunidad de bloque', parent: general ? undefined : parent };
    const success = change(current => {
      if (Object.values(current.communities).some(item => item.name.toLowerCase() === community.name.toLowerCase())) return 'Ya existe una comunidad con ese nombre.';
      return {
        ...current,
        communities: { ...current.communities, [scope]: community },
        contacts: [...current.contacts, { id: id(), scope, name: 'Administración', role: 'Administración de fincas', phones: ['+34 910 000 101', '+34 910 000 110'], icon: 'briefcase' }],
        threads: [...current.threads, { id: id(), scope, title: communityGroupName, icon: 'users', messages: [] }],
      };
    }, 'Comunidad creada');
    if (success) created(scope);
  }
  return <Sheet title="Crear comunidad" close={close}>
    <Select label="Tipo de comunidad" value={kind} onChange={setKind} options={options({ global: 'General', block: 'Bloque' })} />
    {kind === 'global' ? <T>Las viviendas se incorporan desde las comunidades de bloque.</T> :
      <Select label="Comunidad general" value={parent} onChange={setParent} options={globals.map(value => ({ value, label: data.communities[value].name }))} />}
    <Field label="Nombre" value={name} onChangeText={setName} maxLength={70} />
    <Field label="Dirección" value={address} onChangeText={setAddress} maxLength={120} />
    <ErrorText message={error} />
    <Button label="Crear comunidad" icon="plus" onPress={save} />
  </Sheet>;
}
