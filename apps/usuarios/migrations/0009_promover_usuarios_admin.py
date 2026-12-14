from django.db import migrations


def promover_usuarios(apps, schema_editor):
    Usuario = apps.get_model("usuarios", "Usuario")

    Usuario.objects.filter(
        email__in=[
            'luiz.sizenando@escolar.ifrn.edu.br',
            'soares.ionara@escolar.ifrn.edu.br',
        ]
    ).update(
        is_staff=True,
        is_superuser=True,
    )


class Migration(migrations.Migration):

    dependencies = [
        ('usuarios', '0008_promover_usuario_admin'),
    ]

    operations = [
        migrations.RunPython(
            promover_usuarios,
            migrations.RunPython.noop
        ),
    ]